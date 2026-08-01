package com.example.domain.model

enum class WeatherTheme(
    val title: String,
    val primaryColorHex: Long,
    val secondaryColorHex: Long,
    val accentColorHex: Long,
    val description: String
) {
    NEBULA_CLEAR(
        title = "Nebula Clear",
        primaryColorHex = 0xFF0D0418,
        secondaryColorHex = 0xFF1F0833,
        accentColorHex = 0xFFA855F7,
        description = "Deep AMOLED dark space theme with glowing violet accents"
    ),
    RAINY_LOFI(
        title = "Rainy Lofi",
        primaryColorHex = 0xFF06101E,
        secondaryColorHex = 0xFF0B2136,
        accentColorHex = 0xFF38BDF8,
        description = "Cool rainy ambient theme with soft sapphire glow"
    ),
    SUNSET_GROOVE(
        title = "Sunset Groove",
        primaryColorHex = 0xFF18080C,
        secondaryColorHex = 0xFF2E0F17,
        accentColorHex = 0xFFF43F5E,
        description = "Warm dusk sunset theme with magenta & coral highlight"
    ),
    CYBER_NIGHT(
        title = "Cyber Night",
        primaryColorHex = 0xFF050B14,
        secondaryColorHex = 0xFF0A182E,
        accentColorHex = 0xFF06B6D4,
        description = "Futuristic glass theme with glowing cyan luminescence"
    )
}
