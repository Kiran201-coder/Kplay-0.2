package com.example.domain.model

data class Playlist(
    val id: String,
    val name: String,
    val description: String,
    val coverUrl: String? = null,
    val songCount: Int = 0,
    val isAiGenerated: Boolean = false,
    val moodTag: String? = null,
    val songs: List<Song> = emptyList()
)
