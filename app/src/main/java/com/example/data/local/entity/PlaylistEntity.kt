package com.example.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "playlists")
data class PlaylistEntity(
    @PrimaryKey val id: String,
    val name: String,
    val description: String,
    val coverUrl: String?,
    val isAiGenerated: Boolean,
    val moodTag: String?
)

@Entity(tableName = "playlist_song_cross_ref", primaryKeys = ["playlistId", "songId"])
data class PlaylistSongCrossRef(
    val playlistId: String,
    val songId: String
)

@Entity(tableName = "recently_played")
data class HistoryEntity(
    @PrimaryKey val songId: String,
    val playedAtTimestamp: Long = System.currentTimeMillis()
)
