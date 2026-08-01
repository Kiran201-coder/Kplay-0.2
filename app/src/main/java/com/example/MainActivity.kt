package com.example

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.core.content.ContextCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.presentation.components.GlassNavigationBar
import com.example.presentation.components.KPlayTab
import com.example.presentation.components.MiniPlayer
import com.example.presentation.screens.AiMoodScreen
import com.example.presentation.screens.EqualizerScreen
import com.example.presentation.screens.FullPlayerScreen
import com.example.presentation.screens.HomeScreen
import com.example.presentation.screens.LibraryScreen
import com.example.presentation.screens.LyricsScreen
import com.example.presentation.screens.SearchScreen
import com.example.presentation.screens.SettingsScreen
import com.example.presentation.viewmodel.KPlayViewModel
import com.example.ui.theme.AmoledBlack
import com.example.ui.theme.KPlayTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            KPlayTheme {
                val viewModel: KPlayViewModel = viewModel()

                // Request Storage & Notification Permissions
                val permissionLauncher = rememberLauncherForActivityResult(
                    contract = ActivityResultContracts.RequestMultiplePermissions()
                ) { permissions ->
                    if (permissions.values.any { it }) {
                        viewModel.scanLocalFolderAudio()
                    }
                }

                LaunchedEffect(Unit) {
                    val permissionsToRequest = mutableListOf<String>()
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.READ_MEDIA_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                            permissionsToRequest.add(Manifest.permission.READ_MEDIA_AUDIO)
                        }
                        if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                            permissionsToRequest.add(Manifest.permission.POST_NOTIFICATIONS)
                        }
                    } else {
                        if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                            permissionsToRequest.add(Manifest.permission.READ_EXTERNAL_STORAGE)
                        }
                    }

                    if (permissionsToRequest.isNotEmpty()) {
                        permissionLauncher.launch(permissionsToRequest.toTypedArray())
                    }
                }

                KPlayMainApp(viewModel = viewModel)
            }
        }
    }
}

@Composable
fun KPlayMainApp(viewModel: KPlayViewModel) {
    val playbackState by viewModel.playbackState.collectAsState()
    val equalizerState by viewModel.equalizerState.collectAsState()
    val weatherTheme by viewModel.currentWeatherTheme.collectAsState()
    val selectedTab by viewModel.selectedTab.collectAsState()

    val isExpanded by viewModel.isFullPlayerExpanded.collectAsState()
    val showLyrics by viewModel.showLyricsScreen.collectAsState()

    val localSongs by viewModel.localSongs.collectAsState()
    val favoriteSongs by viewModel.favoriteSongs.collectAsState()
    val recentlyPlayed by viewModel.recentlyPlayed.collectAsState()
    val aiPlaylists by viewModel.aiPlaylists.collectAsState()

    val searchQuery by viewModel.searchQuery.collectAsState()
    val searchResults by viewModel.searchResults.collectAsState()
    val isScanning by viewModel.isScanningLocalAudio.collectAsState()
    val isGeneratingAi by viewModel.isGeneratingAiPlaylist.collectAsState()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
    ) {
        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = AmoledBlack,
            bottomBar = {
                Column {
                    // Floating Mini Player when song is playing and player is NOT expanded
                    if (playbackState.currentSong != null && !isExpanded && !showLyrics) {
                        MiniPlayer(
                            playbackState = playbackState,
                            onTogglePlayPause = { viewModel.togglePlayPause() },
                            onNext = { viewModel.playNext() },
                            onExpandPlayer = { viewModel.setFullPlayerExpanded(true) }
                        )
                    }

                    // Floating Glass Bottom Navigation Bar
                    if (!isExpanded && !showLyrics) {
                        GlassNavigationBar(
                            currentTab = selectedTab,
                            onTabSelected = { tab -> viewModel.setSelectedTab(tab) }
                        )
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when (selectedTab) {
                    KPlayTab.HOME -> HomeScreen(
                        localSongs = localSongs,
                        recentlyPlayed = recentlyPlayed,
                        currentWeatherTheme = weatherTheme,
                        onSelectWeatherTheme = { theme -> viewModel.setWeatherTheme(theme) },
                        onPlaySong = { songs, index -> viewModel.playQueue(songs, index) },
                        onToggleFavorite = { song -> viewModel.toggleFavorite(song) },
                        onOpenAiMoodPrompt = { viewModel.setSelectedTab(KPlayTab.AI_MOOD) },
                        onOpenSearch = { viewModel.setSelectedTab(KPlayTab.SEARCH) },
                        onOpenSettings = { viewModel.setSelectedTab(KPlayTab.SETTINGS) }
                    )
                    KPlayTab.LIBRARY -> LibraryScreen(
                        localSongs = localSongs,
                        favoriteSongs = favoriteSongs,
                        aiPlaylists = aiPlaylists,
                        isScanning = isScanning,
                        onScanDeviceAudio = { viewModel.scanLocalFolderAudio() },
                        onPlaySong = { songs, index -> viewModel.playQueue(songs, index) },
                        onToggleFavorite = { song -> viewModel.toggleFavorite(song) }
                    )
                    KPlayTab.SEARCH -> SearchScreen(
                        searchQuery = searchQuery,
                        searchResults = searchResults,
                        onQueryChanged = { query -> viewModel.onSearchQueryChanged(query) },
                        onPlaySong = { songs, index -> viewModel.playQueue(songs, index) },
                        onToggleFavorite = { song -> viewModel.toggleFavorite(song) }
                    )
                    KPlayTab.AI_MOOD -> AiMoodScreen(
                        isGenerating = isGeneratingAi,
                        onGeneratePlaylist = { prompt -> viewModel.generateAiMoodPlaylist(prompt) }
                    )
                    KPlayTab.EQUALIZER -> EqualizerScreen(
                        equalizerState = equalizerState,
                        onEqualizerStateChanged = { eq -> viewModel.updateEqualizer(eq) }
                    )
                    KPlayTab.SETTINGS -> SettingsScreen()
                }
            }
        }

        // Full Screen VisionOS Glass Player Sheet Overlay
        AnimatedVisibility(
            visible = isExpanded,
            enter = slideInVertically(initialOffsetY = { it }),
            exit = slideOutVertically(targetOffsetY = { it })
        ) {
            FullPlayerScreen(
                playbackState = playbackState,
                onCollapse = { viewModel.setFullPlayerExpanded(false) },
                onTogglePlayPause = { viewModel.togglePlayPause() },
                onNext = { viewModel.playNext() },
                onPrevious = { viewModel.playPrevious() },
                onSeekTo = { pos -> viewModel.seekTo(pos) },
                onToggleShuffle = { viewModel.toggleShuffle() },
                onToggleRepeat = { viewModel.toggleRepeat() },
                onToggleFavorite = { song -> viewModel.toggleFavorite(song) },
                onOpenLyrics = { viewModel.setShowLyricsScreen(true) },
                onOpenEqualizer = {
                    viewModel.setFullPlayerExpanded(false)
                    viewModel.setSelectedTab(KPlayTab.EQUALIZER)
                }
            )
        }

        // Synchronized Lyrics Overlay
        AnimatedVisibility(
            visible = showLyrics,
            enter = slideInVertically(initialOffsetY = { it }),
            exit = slideOutVertically(targetOffsetY = { it })
        ) {
            LyricsScreen(
                song = playbackState.currentSong,
                positionMs = playbackState.positionMs,
                onBack = { viewModel.setShowLyricsScreen(false) },
                onSeekTo = { pos -> viewModel.seekTo(pos) }
            )
        }
    }
}
