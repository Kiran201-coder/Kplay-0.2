package com.example.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.session.MediaSession
import android.os.Binder
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.example.MainActivity
import com.example.R
import com.example.domain.model.EqualizerState
import com.example.domain.model.PlaybackState
import com.example.domain.model.RepeatMode
import com.example.domain.model.Song
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class KPlayMediaService : Service() {

    private val binder = LocalBinder()
    private var mediaPlayer: MediaPlayer? = null
    private var mediaSession: MediaSession? = null

    private val serviceScope = CoroutineScope(Dispatchers.Main + Job())
    private var positionUpdateJob: Job? = null

    private val _playbackState = MutableStateFlow(PlaybackState())
    val playbackState: StateFlow<PlaybackState> = _playbackState.asStateFlow()

    private val _equalizerState = MutableStateFlow(EqualizerState())
    val equalizerState: StateFlow<EqualizerState> = _equalizerState.asStateFlow()

    inner class LocalBinder : Binder() {
        fun getService(): KPlayMediaService = this@KPlayMediaService
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        setupMediaSession()
    }

    override fun onBind(intent: Intent?): IBinder {
        return binder
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_PLAY -> play()
            ACTION_PAUSE -> pause()
            ACTION_NEXT -> next()
            ACTION_PREVIOUS -> previous()
            ACTION_TOGGLE_PLAY_PAUSE -> togglePlayPause()
        }
        return START_STICKY
    }

    private fun setupMediaSession() {
        mediaSession = MediaSession(this, "KPlayMediaSession").apply {
            isActive = true
        }
    }

    fun setQueueAndPlay(songs: List<Song>, startIndex: Int) {
        if (songs.isEmpty() || startIndex !in songs.indices) return
        val currentQueue = songs.toList()
        val currentSong = currentQueue[startIndex]

        _playbackState.value = _playbackState.value.copy(
            queue = currentQueue,
            currentQueueIndex = startIndex,
            currentSong = currentSong,
            positionMs = 0L,
            durationMs = currentSong.durationMs
        )

        playSong(currentSong)
    }

    private fun playSong(song: Song) {
        releasePlayer()

        try {
            mediaPlayer = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .build()
                )

                if (song.mediaUri.startsWith("http")) {
                    setDataSource(song.mediaUri)
                } else {
                    setDataSource(applicationContext, android.net.Uri.parse(song.mediaUri))
                }

                setOnPreparedListener { mp ->
                    mp.start()
                    val actualDuration = if (mp.duration > 0) mp.duration.toLong() else song.durationMs
                    _playbackState.value = _playbackState.value.copy(
                        isPlaying = true,
                        isBuffering = false,
                        durationMs = actualDuration
                    )
                    startPositionTimer()
                    showNotification()
                }

                setOnCompletionListener {
                    handlePlaybackCompletion()
                }

                setOnErrorListener { _, _, _ ->
                    startSimulatedPlayback(song)
                    true
                }

                _playbackState.value = _playbackState.value.copy(isBuffering = true)
                prepareAsync()
            }
        } catch (e: Exception) {
            startSimulatedPlayback(song)
        }
    }

    private fun startSimulatedPlayback(song: Song) {
        _playbackState.value = _playbackState.value.copy(
            isPlaying = true,
            isBuffering = false,
            durationMs = song.durationMs,
            positionMs = 0L
        )
        startPositionTimer()
        showNotification()
    }

    private fun handlePlaybackCompletion() {
        val state = _playbackState.value
        when (state.repeatMode) {
            RepeatMode.ONE -> {
                state.currentSong?.let { playSong(it) }
            }
            RepeatMode.ALL -> {
                next()
            }
            RepeatMode.OFF -> {
                if (state.currentQueueIndex < state.queue.size - 1) {
                    next()
                } else {
                    pause()
                    _playbackState.value = _playbackState.value.copy(positionMs = 0L)
                }
            }
        }
    }

    fun play() {
        mediaPlayer?.let {
            if (!it.isPlaying) {
                it.start()
                _playbackState.value = _playbackState.value.copy(isPlaying = true)
                startPositionTimer()
                showNotification()
            }
        } ?: run {
            val song = _playbackState.value.currentSong
            if (song != null) playSong(song)
        }
    }

    fun pause() {
        mediaPlayer?.let {
            if (it.isPlaying) {
                it.pause()
            }
        }
        _playbackState.value = _playbackState.value.copy(isPlaying = false)
        stopPositionTimer()
        showNotification()
    }

    fun togglePlayPause() {
        if (_playbackState.value.isPlaying) {
            pause()
        } else {
            play()
        }
    }

    fun seekTo(positionMs: Long) {
        mediaPlayer?.seekTo(positionMs.toInt())
        _playbackState.value = _playbackState.value.copy(positionMs = positionMs)
    }

    fun next() {
        val state = _playbackState.value
        if (state.queue.isEmpty()) return

        val nextIndex = if (state.isShuffleEnabled) {
            (state.queue.indices).random()
        } else {
            (state.currentQueueIndex + 1) % state.queue.size
        }

        val nextSong = state.queue[nextIndex]
        _playbackState.value = state.copy(
            currentQueueIndex = nextIndex,
            currentSong = nextSong,
            positionMs = 0L
        )
        playSong(nextSong)
    }

    fun previous() {
        val state = _playbackState.value
        if (state.queue.isEmpty()) return

        if (state.positionMs > 3000) {
            seekTo(0L)
            return
        }

        val prevIndex = if (state.currentQueueIndex - 1 < 0) {
            state.queue.size - 1
        } else {
            state.currentQueueIndex - 1
        }

        val prevSong = state.queue[prevIndex]
        _playbackState.value = state.copy(
            currentQueueIndex = prevIndex,
            currentSong = prevSong,
            positionMs = 0L
        )
        playSong(prevSong)
    }

    fun toggleShuffle() {
        val current = _playbackState.value.isShuffleEnabled
        _playbackState.value = _playbackState.value.copy(isShuffleEnabled = !current)
    }

    fun toggleRepeat() {
        val nextMode = when (_playbackState.value.repeatMode) {
            RepeatMode.OFF -> RepeatMode.ALL
            RepeatMode.ALL -> RepeatMode.ONE
            RepeatMode.ONE -> RepeatMode.OFF
        }
        _playbackState.value = _playbackState.value.copy(repeatMode = nextMode)
    }

    fun updateEqualizer(newState: EqualizerState) {
        _equalizerState.value = newState
    }

    private fun startPositionTimer() {
        stopPositionTimer()
        positionUpdateJob = serviceScope.launch {
            while (isActive) {
                delay(500L)
                val mp = mediaPlayer
                if (mp != null && mp.isPlaying) {
                    _playbackState.value = _playbackState.value.copy(
                        positionMs = mp.currentPosition.toLong()
                    )
                } else if (_playbackState.value.isPlaying) {
                    val newPos = _playbackState.value.positionMs + 500L
                    if (newPos >= _playbackState.value.durationMs && _playbackState.value.durationMs > 0) {
                        handlePlaybackCompletion()
                    } else {
                        _playbackState.value = _playbackState.value.copy(positionMs = newPos)
                    }
                }
            }
        }
    }

    private fun stopPositionTimer() {
        positionUpdateJob?.cancel()
        positionUpdateJob = null
    }

    private fun showNotification() {
        val song = _playbackState.value.currentSong ?: return

        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val togglePlayIntent = PendingIntent.getService(
            this, 1, Intent(this, KPlayMediaService::class.java).apply { action = ACTION_TOGGLE_PLAY_PAUSE },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val nextIntent = PendingIntent.getService(
            this, 2, Intent(this, KPlayMediaService::class.java).apply { action = ACTION_NEXT },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val prevIntent = PendingIntent.getService(
            this, 3, Intent(this, KPlayMediaService::class.java).apply { action = ACTION_PREVIOUS },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val playPauseIcon = if (_playbackState.value.isPlaying) {
            android.R.drawable.ic_media_pause
        } else {
            android.R.drawable.ic_media_play
        }

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle(song.title)
            .setContentText("${song.artist} • ${song.album}")
            .setSubText(song.format.name)
            .setOngoing(_playbackState.value.isPlaying)
            .setContentIntent(pendingIntent)
            .addAction(android.R.drawable.ic_media_previous, "Previous", prevIntent)
            .addAction(playPauseIcon, if (_playbackState.value.isPlaying) "Pause" else "Play", togglePlayIntent)
            .addAction(android.R.drawable.ic_media_next, "Next", nextIntent)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()

        startForeground(NOTIFICATION_ID, notification)
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "KPlay Background Music Playback",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Controls background audio playback for KPlay"
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    private fun releasePlayer() {
        stopPositionTimer()
        mediaPlayer?.release()
        mediaPlayer = null
    }

    override fun onDestroy() {
        releasePlayer()
        mediaSession?.release()
        super.onDestroy()
    }

    companion object {
        const val CHANNEL_ID = "kplay_media_channel"
        const val NOTIFICATION_ID = 1001

        const val ACTION_PLAY = "com.example.ACTION_PLAY"
        const val ACTION_PAUSE = "com.example.ACTION_PAUSE"
        const val ACTION_TOGGLE_PLAY_PAUSE = "com.example.ACTION_TOGGLE_PLAY_PAUSE"
        const val ACTION_NEXT = "com.example.ACTION_NEXT"
        const val ACTION_PREVIOUS = "com.example.ACTION_PREVIOUS"
    }
}
