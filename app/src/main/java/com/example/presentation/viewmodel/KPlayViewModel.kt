package com.example.presentation.viewmodel

import android.app.Application
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.os.IBinder
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.KPlayDatabase
import com.example.data.local.LocalAudioScanner
import com.example.data.local.entity.HistoryEntity
import com.example.data.local.entity.PlaylistEntity
import com.example.data.local.entity.SongEntity
import com.example.data.remote.GeminiAiService
import com.example.data.remote.OnlineMusicRepository
import com.example.domain.model.EqualizerState
import com.example.domain.model.PlaybackState
import com.example.domain.model.Playlist
import com.example.domain.model.Song
import com.example.domain.model.WeatherTheme
import com.example.presentation.components.KPlayTab
import com.example.service.KPlayMediaService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class KPlayViewModel(application: Application) : AndroidViewModel(application) {

    private val db = KPlayDatabase.getDatabase(application)
    private val songDao = db.songDao()
    private val playlistDao = db.playlistDao()

    private val audioScanner = LocalAudioScanner(application)
    private val onlineRepository = OnlineMusicRepository()
    private val geminiService = GeminiAiService()

    private var mediaService: KPlayMediaService? = null
    private var isBound = false

    val playbackState: StateFlow<PlaybackState> = MutableStateFlow(PlaybackState())
    val equalizerState: StateFlow<EqualizerState> = MutableStateFlow(EqualizerState())

    private val _currentWeatherTheme = MutableStateFlow(WeatherTheme.NEBULA_CLEAR)
    val currentWeatherTheme: StateFlow<WeatherTheme> = _currentWeatherTheme.asStateFlow()

    private val _selectedTab = MutableStateFlow(KPlayTab.HOME)
    val selectedTab: StateFlow<KPlayTab> = _selectedTab.asStateFlow()

    private val _isFullPlayerExpanded = MutableStateFlow(false)
    val isFullPlayerExpanded: StateFlow<Boolean> = _isFullPlayerExpanded.asStateFlow()

    private val _showLyricsScreen = MutableStateFlow(false)
    val showLyricsScreen: StateFlow<Boolean> = _showLyricsScreen.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    private val _searchResults = MutableStateFlow<List<Song>>(emptyList())
    val searchResults: StateFlow<List<Song>> = _searchResults.asStateFlow()

    private val _isScanningLocalAudio = MutableStateFlow(false)
    val isScanningLocalAudio: StateFlow<Boolean> = _isScanningLocalAudio.asStateFlow()

    private val _isGeneratingAiPlaylist = MutableStateFlow(false)
    val isGeneratingAiPlaylist: StateFlow<Boolean> = _isGeneratingAiPlaylist.asStateFlow()

    private val _aiPlaylists = MutableStateFlow<List<Playlist>>(emptyList())
    val aiPlaylists: StateFlow<List<Playlist>> = _aiPlaylists.asStateFlow()

    val localSongs: StateFlow<List<Song>> = songDao.getAllSongs()
        .map { entities -> entities.map { it.toDomainModel() } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val favoriteSongs: StateFlow<List<Song>> = songDao.getFavoriteSongs()
        .map { entities -> entities.map { it.toDomainModel() } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val recentlyPlayed: StateFlow<List<Song>> = songDao.getRecentlyPlayedSongs()
        .map { entities -> entities.map { it.toDomainModel() } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val serviceConnection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, service: IBinder?) {
            val binder = service as KPlayMediaService.LocalBinder
            val s = binder.getService()
            mediaService = s
            isBound = true

            viewModelScope.launch {
                s.playbackState.collect { state ->
                    (playbackState as MutableStateFlow).value = state
                }
            }
            viewModelScope.launch {
                s.equalizerState.collect { eq ->
                    (equalizerState as MutableStateFlow).value = eq
                }
            }
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            mediaService = null
            isBound = false
        }
    }

    init {
        bindService()
        scanLocalFolderAudio()
    }

    private fun bindService() {
        val intent = Intent(getApplication(), KPlayMediaService::class.java)
        getApplication<Application>().startService(intent)
        getApplication<Application>().bindService(intent, serviceConnection, Context.BIND_AUTO_CREATE)
    }

    fun scanLocalFolderAudio() {
        viewModelScope.launch {
            _isScanningLocalAudio.value = true
            val songs = audioScanner.scanLocalDeviceAudio()
            val entities = songs.map { SongEntity.fromDomainModel(it) }
            songDao.insertSongs(entities)
            _isScanningLocalAudio.value = false
        }
    }

    fun playQueue(songs: List<Song>, startIndex: Int) {
        if (songs.isEmpty() || startIndex !in songs.indices) return
        val song = songs[startIndex]

        viewModelScope.launch {
            songDao.insertHistory(HistoryEntity(songId = song.id))
        }

        mediaService?.setQueueAndPlay(songs, startIndex)
        _isFullPlayerExpanded.value = true
    }

    fun togglePlayPause() {
        mediaService?.togglePlayPause()
    }

    fun playNext() {
        mediaService?.next()
    }

    fun playPrevious() {
        mediaService?.previous()
    }

    fun seekTo(positionMs: Long) {
        mediaService?.seekTo(positionMs)
    }

    fun toggleShuffle() {
        mediaService?.toggleShuffle()
    }

    fun toggleRepeat() {
        mediaService?.toggleRepeat()
    }

    fun toggleFavorite(song: Song) {
        viewModelScope.launch {
            val updatedState = !song.isFavorite
            songDao.updateFavoriteState(song.id, updatedState)
        }
    }

    fun setWeatherTheme(theme: WeatherTheme) {
        _currentWeatherTheme.value = theme
    }

    fun setSelectedTab(tab: KPlayTab) {
        _selectedTab.value = tab
    }

    fun setFullPlayerExpanded(expanded: Boolean) {
        _isFullPlayerExpanded.value = expanded
    }

    fun setShowLyricsScreen(show: Boolean) {
        _showLyricsScreen.value = show
    }

    fun onSearchQueryChanged(query: String) {
        _searchQuery.value = query
        viewModelScope.launch {
            _searchResults.value = onlineRepository.searchOnlineSongs(query)
        }
    }

    fun updateEqualizer(newState: EqualizerState) {
        mediaService?.updateEqualizer(newState)
        (equalizerState as MutableStateFlow).value = newState
    }

    fun generateAiMoodPlaylist(prompt: String) {
        viewModelScope.launch {
            _isGeneratingAiPlaylist.value = true
            val songs = geminiService.generateAiMoodPlaylist(prompt, currentWeatherTheme.value.title)
            val newPlaylist = Playlist(
                id = "ai_gen_${System.currentTimeMillis()}",
                name = "AI Mood: $prompt",
                description = "Custom synthesized playlist by Gemini AI",
                songCount = songs.size,
                isAiGenerated = true,
                moodTag = prompt,
                songs = songs
            )

            // Save to database
            val playlistEntity = PlaylistEntity(
                id = newPlaylist.id,
                name = newPlaylist.name,
                description = newPlaylist.description,
                coverUrl = songs.firstOrNull()?.artworkUrl,
                isAiGenerated = true,
                moodTag = prompt
            )
            playlistDao.insertPlaylist(playlistEntity)
            songDao.insertSongs(songs.map { SongEntity.fromDomainModel(it) })

            _aiPlaylists.value = _aiPlaylists.value + newPlaylist
            _isGeneratingAiPlaylist.value = false

            // Auto play generated playlist
            playQueue(songs, 0)
        }
    }

    override fun onCleared() {
        if (isBound) {
            getApplication<Application>().unbindService(serviceConnection)
            isBound = false
        }
        super.onCleared()
    }
}
