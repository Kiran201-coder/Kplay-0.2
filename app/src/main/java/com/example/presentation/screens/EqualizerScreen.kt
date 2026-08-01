package com.example.presentation.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Equalizer
import androidx.compose.material3.Icon
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.domain.model.EqualizerState
import com.example.presentation.components.Glassmorphic3DCard
import com.example.ui.theme.NeonCyan
import com.example.ui.theme.NeonPurple
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import com.example.ui.theme.VisionOSGlassBorder

@Composable
fun EqualizerScreen(
    equalizerState: EqualizerState,
    onEqualizerStateChanged: (EqualizerState) -> Unit
) {
    val scrollState = rememberScrollState()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF06030C))
            .padding(horizontal = 20.dp)
            .testTag("equalizer_screen")
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(bottom = 120.dp)
        ) {
            Spacer(modifier = Modifier.height(20.dp))

            // Title & Enable Switch
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "10-Band Equalizer",
                        color = TextPrimary,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Text(
                        text = "VisionOS 3D Spatial Audio Engine",
                        color = TextSecondary,
                        fontSize = 12.sp
                    )
                }

                Switch(
                    checked = equalizerState.isEnabled,
                    onCheckedChange = { isEnabled ->
                        onEqualizerStateChanged(equalizerState.copy(isEnabled = isEnabled))
                    },
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = Color.White,
                        checkedTrackColor = NeonPurple
                    ),
                    modifier = Modifier.testTag("eq_switch")
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Presets Selector Chips
            Text(
                text = "EQ Presets",
                color = TextPrimary,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.height(10.dp))

            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(EqualizerState.PRESETS.keys.toList()) { presetName ->
                    val isSelected = equalizerState.selectedPreset == presetName
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(
                                if (isSelected) NeonPurple.copy(alpha = 0.35f) else Color(0x221F0833)
                            )
                            .border(
                                1.dp,
                                if (isSelected) NeonPurple else VisionOSGlassBorder,
                                RoundedCornerShape(16.dp)
                            )
                            .clickable {
                                val gains = EqualizerState.PRESETS[presetName] ?: equalizerState.bandGains
                                onEqualizerStateChanged(
                                    equalizerState.copy(
                                        selectedPreset = presetName,
                                        bandGains = gains
                                    )
                                )
                            }
                            .padding(horizontal = 14.dp, vertical = 8.dp)
                            .testTag("eq_preset_$presetName")
                    ) {
                        Text(
                            text = presetName,
                            color = if (isSelected) TextPrimary else TextSecondary,
                            fontSize = 12.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // 10 Frequency Band Sliders
            Glassmorphic3DCard(
                modifier = Modifier.fillMaxWidth(),
                glowColor = NeonPurple
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "10 FREQUENCY BANDS (-12dB to +12dB)",
                        color = NeonPurple,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    EqualizerState.BAND_FREQUENCIES.forEachIndexed { index, freq ->
                        val currentGain = equalizerState.bandGains.getOrElse(index) { 0f }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = freq,
                                color = TextPrimary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.width(50.dp)
                            )

                            Slider(
                                value = currentGain,
                                onValueChange = { gain ->
                                    val updatedGains = equalizerState.bandGains.toMutableList()
                                    if (index in updatedGains.indices) {
                                        updatedGains[index] = gain
                                    }
                                    onEqualizerStateChanged(
                                        equalizerState.copy(
                                            bandGains = updatedGains,
                                            selectedPreset = "Custom"
                                        )
                                    )
                                },
                                valueRange = -12f..12f,
                                enabled = equalizerState.isEnabled,
                                colors = SliderDefaults.colors(
                                    thumbColor = NeonPurple,
                                    activeTrackColor = NeonPurple,
                                    inactiveTrackColor = Color.White.copy(alpha = 0.15f)
                                ),
                                modifier = Modifier.weight(1f)
                            )

                            Text(
                                text = String.format("%+.1f dB", currentGain),
                                color = NeonCyan,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.width(60.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Bass Boost & 3D Virtualizer Controls
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Glassmorphic3DCard(
                    modifier = Modifier.weight(1f),
                    glowColor = NeonCyan
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "BASS BOOST",
                            color = NeonCyan,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "${equalizerState.bassBoost.toInt()}%",
                            color = TextPrimary,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Slider(
                            value = equalizerState.bassBoost,
                            onValueChange = { bass ->
                                onEqualizerStateChanged(equalizerState.copy(bassBoost = bass))
                            },
                            valueRange = 0f..100f,
                            enabled = equalizerState.isEnabled,
                            colors = SliderDefaults.colors(
                                thumbColor = NeonCyan,
                                activeTrackColor = NeonCyan
                            )
                        )
                    }
                }

                Glassmorphic3DCard(
                    modifier = Modifier.weight(1f),
                    glowColor = NeonPurple
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "3D VIRTUALIZER",
                            color = NeonPurple,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "${equalizerState.virtualizer.toInt()}%",
                            color = TextPrimary,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Slider(
                            value = equalizerState.virtualizer,
                            onValueChange = { virt ->
                                onEqualizerStateChanged(equalizerState.copy(virtualizer = virt))
                            },
                            valueRange = 0f..100f,
                            enabled = equalizerState.isEnabled,
                            colors = SliderDefaults.colors(
                                thumbColor = NeonPurple,
                                activeTrackColor = NeonPurple
                            )
                        )
                    }
                }
            }
        }
    }
}
