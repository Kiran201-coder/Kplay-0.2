package com.example.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.example.domain.model.AudioFormat
import com.example.domain.model.Song

@Entity(tableName = "songs")
data class SongEntity(
    @PrimaryKey val id: String,
    val title: String,
    val artist: String,
    val album: String,
    val durationMs: Long,
    val mediaUri: String,
    val artworkUrl: String?,
    val isOffline: Boolean,
    val isFavorite: Boolean,
    val format: String,
    val genre: String,
    val year: Int,
    val bitrateKbps: Int,
    val albumAccentColorHex: String
) {
    fun toDomainModel(): Song {
        return Song(
            id = id,
            title = title,
            artist = artist,
            album = album,
            durationMs = durationMs,
            mediaUri = mediaUri,
            artworkUrl = artworkUrl,
            isOffline = isOffline,
            isFavorite = isFavorite,
            format = try { AudioFormat.valueOf(format) } catch (e: Exception) { AudioFormat.MP3 },
            genre = genre,
            year = year,
            bitrateKbps = bitrateKbps,
            albumAccentColorHex = albumAccentColorHex
        )
    }

    companion object {
        fun fromDomainModel(song: Song): SongEntity {
            return SongEntity(
                id = song.id,
                title = song.title,
                artist = song.artist,
                album = song.album,
                durationMs = song.durationMs,
                mediaUri = song.mediaUri,
                artworkUrl = song.artworkUrl,
                isOffline = song.isOffline,
                isFavorite = song.isFavorite,
                format = song.format.name,
                genre = song.genre,
                year = song.year,
                bitrateKbps = song.bitrateKbps,
                albumAccentColorHex = song.albumAccentColorHex
            )
        }
    }
}
