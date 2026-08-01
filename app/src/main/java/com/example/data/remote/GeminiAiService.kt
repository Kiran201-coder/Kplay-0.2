package com.example.data.remote

import com.example.BuildConfig
import com.example.domain.model.AudioFormat
import com.example.domain.model.LyricLine
import com.example.domain.model.Song
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class GeminiAiService {

    private val client = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .build()

    suspend fun generateAiMoodPlaylist(userPrompt: String, weatherCondition: String = "Clear"): List<Song> = withContext(Dispatchers.IO) {
        val apiKey = BuildConfig.GEMINI_API_KEY
        if (apiKey.isEmpty() || apiKey == "MY_GEMINI_API_KEY") {
            return@withContext getFallbackAiSongs(userPrompt)
        }

        val promptText = """
            You are KPlay AI Music Curator. Create a list of 5 curated song recommendations based on the user's mood prompt: "$userPrompt" and weather condition: "$weatherCondition".
            Return ONLY a raw JSON array of objects without markdown fences, with keys:
            - "title": string
            - "artist": string
            - "album": string
            - "genre": string
            - "accentColorHex": string
            - "lyricSnippet": string
        """.trimIndent()

        val jsonBody = JSONObject().apply {
            put("contents", JSONArray().apply {
                put(JSONObject().apply {
                    put("parts", JSONArray().apply {
                        put(JSONObject().apply {
                            put("text", promptText)
                        })
                    })
                })
            })
            put("generationConfig", JSONObject().apply {
                put("responseMimeType", "application/json")
                put("temperature", 0.7)
            })
        }.toString()

        val url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=$apiKey"
        val request = Request.Builder()
            .url(url)
            .post(jsonBody.toRequestBody("application/json".toMediaType()))
            .build()

        try {
            client.newCall(request).execute().use { response ->
                if (response.isSuccessful) {
                    val responseStr = response.body?.string() ?: ""
                    val parsedSongs = parseGeminiResponse(responseStr)
                    if (parsedSongs.isNotEmpty()) {
                        return@withContext parsedSongs
                    }
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }

        getFallbackAiSongs(userPrompt)
    }

    private fun parseGeminiResponse(jsonString: String): List<Song> {
        val result = mutableListOf<Song>()
        try {
            val root = JSONObject(jsonString)
            val candidates = root.optJSONArray("candidates") ?: return result
            val firstCandidate = candidates.optJSONObject(0) ?: return result
            val content = firstCandidate.optJSONObject("content") ?: return result
            val parts = content.optJSONArray("parts") ?: return result
            val text = parts.optJSONObject(0)?.optString("text") ?: ""

            val songsArray = JSONArray(text)
            for (i in 0 until songsArray.length()) {
                val elem = songsArray.optJSONObject(i) ?: continue
                val title = elem.optString("title", "AI Song ${i + 1}")
                val artist = elem.optString("artist", "AI Artist")
                val album = elem.optString("album", "AI Mood Anthology")
                val genre = elem.optString("genre", "AI Chill")
                val color = elem.optString("accentColorHex", "#A855F7")
                val lyric = elem.optString("lyricSnippet", "Melodies curated by Gemini AI for KPlay")

                result.add(
                    Song(
                        id = "ai_gemini_${System.currentTimeMillis()}_$i",
                        title = title,
                        artist = artist,
                        album = album,
                        durationMs = 215000L,
                        mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                        artworkUrl = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop",
                        isOffline = false,
                        isFavorite = true,
                        format = AudioFormat.ONLINE_STREAM,
                        genre = genre,
                        year = 2026,
                        bitrateKbps = 320,
                        albumAccentColorHex = color,
                        lyrics = listOf(
                            LyricLine(0L, "♪ AI Mood Generated Track: $title ♪"),
                            LyricLine(12000L, lyric),
                            LyricLine(30000L, "Harmonies crafted specifically for your mood."),
                            LyricLine(60000L, "KPlay VisionOS 3D Audio Stream.")
                        )
                    )
                )
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return result
    }

    private fun getFallbackAiSongs(prompt: String): List<Song> {
        return listOf(
            Song(
                id = "ai_mood_1",
                title = "Vibe Flow: $prompt",
                artist = "KPlay AI Engine",
                album = "AI Customized Moods",
                durationMs = 205000L,
                mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/Jazz_In_Paris.mp3",
                artworkUrl = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop",
                isOffline = false,
                isFavorite = true,
                format = AudioFormat.ONLINE_STREAM,
                genre = "AI Synth / $prompt",
                year = 2026,
                bitrateKbps = 320,
                albumAccentColorHex = "#A855F7",
                lyrics = listOf(
                    LyricLine(0L, "♪ Custom AI Playlist for: $prompt ♪"),
                    LyricLine(15000L, "Adaptive frequencies matched to your current state of mind,"),
                    LyricLine(35000L, "Floating glass visuals responding to the bassline,"),
                    LyricLine(55000L, "Experience the next dimension of KPlay Audio.")
                )
            ),
            Song(
                id = "ai_mood_2",
                title = "Resonant Chill State",
                artist = "Gemini Neural Beats",
                album = "Glassmorphism Frequency",
                durationMs = 192000L,
                mediaUri = "https://storage.googleapis.com/exoplayer-test-media-0/play.mp3",
                artworkUrl = "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop",
                isOffline = false,
                isFavorite = false,
                format = AudioFormat.ONLINE_STREAM,
                genre = "Deep Focus / Chill",
                year = 2026,
                bitrateKbps = 320,
                albumAccentColorHex = "#06B6D4",
                lyrics = listOf(
                    LyricLine(0L, "♪ Deep AI neural pads and glass resonance ♪"),
                    LyricLine(20000L, "Calming waves washing away tension,"),
                    LyricLine(40000L, "Subtle 10-band spatial clarity.")
                )
            )
        )
    }
}
