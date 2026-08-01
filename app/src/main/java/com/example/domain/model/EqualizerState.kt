package com.example.domain.model

data class EqualizerState(
    val isEnabled: Boolean = true,
    val selectedPreset: String = "Balanced",
    // 10 bands gains in dB (-12 to +12) for 31Hz, 62Hz, 125Hz, 250Hz, 500Hz, 1kHz, 2kHz, 4kHz, 8kHz, 16kHz
    val bandGains: List<Float> = listOf(0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f),
    val bassBoost: Float = 30f, // 0 to 100
    val virtualizer: Float = 25f, // 0 to 100 3D spatial sound
    val clarity: Float = 40f
) {
    companion object {
        val BAND_FREQUENCIES = listOf("31Hz", "62Hz", "125Hz", "250Hz", "500Hz", "1kHz", "2kHz", "4kHz", "8kHz", "16kHz")
        
        val PRESETS = mapOf(
            "Balanced" to listOf(0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f),
            "Bass Boost" to listOf(8f, 6f, 4f, 2f, 0f, -1f, -1f, 0f, 2f, 4f),
            "Rock & Metal" to listOf(5f, 4f, 2f, -1f, -2f, 0f, 3f, 5f, 6f, 7f),
            "Electronic" to listOf(6f, 5f, 3f, 0f, -2f, 2f, 1f, 3f, 5f, 6f),
            "Acoustic" to listOf(3f, 2f, 1f, 2f, 3f, 3f, 4f, 3f, 2f, 1f),
            "Vocal Clarity" to listOf(-2f, -1f, 0f, 3f, 5f, 5f, 4f, 2f, 1f, 0f),
            "VisionOS 3D" to listOf(4f, 3f, 2f, 1f, 2f, 3f, 4f, 5f, 6f, 5f)
        )
    }
}
