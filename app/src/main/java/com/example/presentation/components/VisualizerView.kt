package com.example.presentation.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.sin

@Composable
fun AnimatedVisualizerWave(
    modifier: Modifier = Modifier,
    isPlaying: Boolean = true,
    barCount: Int = 32,
    primaryColor: Color = Color(0xFFA855F7),
    secondaryColor: Color = Color(0xFF06B6D4),
    maxHeightDp: Dp = 64.dp
) {
    val infiniteTransition = rememberInfiniteTransition(label = "wave")
    val phase by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 6.28318f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1600, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "phase"
    )

    Canvas(modifier = modifier.fillMaxWidth().height(maxHeightDp)) {
        val width = size.width
        val height = size.height
        val barWidth = (width / (barCount * 1.5f))
        val gap = barWidth * 0.5f

        for (i in 0 until barCount) {
            val normalizedIndex = i.toFloat() / barCount
            val factor = if (isPlaying) {
                (sin(phase + normalizedIndex * 8f) * 0.4f + 0.5f) * (sin(normalizedIndex * 3.14f) * 0.6f + 0.4f)
            } else {
                0.15f
            }

            val barHeight = (height * factor).coerceAtLeast(6f)
            val left = i * (barWidth + gap) + gap
            val top = height - barHeight

            drawRoundRect(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        primaryColor,
                        secondaryColor
                    )
                ),
                topLeft = Offset(left, top),
                size = Size(barWidth, barHeight),
                cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f)
            )
        }
    }
}

@Composable
fun DynamicArtworkAtmosphereCanvas(
    modifier: Modifier = Modifier,
    accentColor: Color = Color(0xFFFF4E00)
) {
    val transition = rememberInfiniteTransition(label = "atmosphere")
    val pulse by transition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(
            animation = tween(4000, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "pulse"
    )

    Canvas(modifier = modifier.fillMaxSize()) {
        val width = size.width
        val height = size.height
        val radius = size.minDimension * 0.8f * pulse

        // Top-Left Coral Flame Glow (#FF4E00)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    accentColor.copy(alpha = 0.30f),
                    accentColor.copy(alpha = 0.10f),
                    Color.Transparent
                ),
                center = Offset(width * 0.15f, height * 0.15f),
                radius = radius
            )
        )

        // Bottom-Right Deep Indigo Glow (#4F46E5)
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(
                    Color(0xFF4F46E5).copy(alpha = 0.25f),
                    Color(0xFF4F46E5).copy(alpha = 0.08f),
                    Color.Transparent
                ),
                center = Offset(width * 0.85f, height * 0.85f),
                radius = radius * 0.9f
            )
        )
    }
}
