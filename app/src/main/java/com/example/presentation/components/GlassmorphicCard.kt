package com.example.presentation.components

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.ui.theme.VisionOSGlassBorder
import com.example.ui.theme.VisionOSGlassFill

@Composable
fun Glassmorphic3DCard(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(24.dp),
    backgroundColor: Color = Color(0x1F201B2E),
    borderColor: Color = VisionOSGlassBorder,
    glowColor: Color = Color(0x66FF4E00),
    elevation: Dp = 12.dp,
    onClick: (() -> Unit)? = null,
    content: @Composable BoxScope.() -> Unit
) {
    var rotX by remember { mutableFloatStateOf(0f) }
    var rotY by remember { mutableFloatStateOf(0f) }
    var isPressed by remember { mutableFloatStateOf(0f) }

    val animatedRotX by animateFloatAsState(
        targetValue = rotX,
        animationSpec = spring(stiffness = Spring.StiffnessLow, dampingRatio = Spring.DampingRatioMediumBouncy),
        label = "rotX"
    )
    val animatedRotY by animateFloatAsState(
        targetValue = rotY,
        animationSpec = spring(stiffness = Spring.StiffnessLow, dampingRatio = Spring.DampingRatioMediumBouncy),
        label = "rotY"
    )
    val animatedScale by animateFloatAsState(
        targetValue = if (isPressed > 0f) 0.96f else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMedium, dampingRatio = Spring.DampingRatioLowBouncy),
        label = "scale"
    )

    Box(
        modifier = modifier
            .graphicsLayer {
                rotationX = animatedRotX
                rotationY = animatedRotY
                scaleX = animatedScale
                scaleY = animatedScale
                cameraDistance = 16f * density
            }
            .shadow(
                elevation = elevation,
                shape = shape,
                ambientColor = glowColor,
                spotColor = glowColor
            )
            .clip(shape)
            .background(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        Color(0x38FFFFFF),
                        backgroundColor,
                        Color(0x1A000000)
                    )
                )
            )
            .border(
                width = 1.dp,
                brush = Brush.linearGradient(
                    colors = listOf(
                        borderColor.copy(alpha = 0.6f),
                        borderColor.copy(alpha = 0.15f),
                        glowColor.copy(alpha = 0.3f)
                    )
                ),
                shape = shape
            )
            .pointerInput(Unit) {
                detectTapGestures(
                    onPress = { offset ->
                        isPressed = 1f
                        val midX = size.width / 2f
                        val midY = size.height / 2f
                        rotX = ((offset.y - midY) / midY) * -8f
                        rotY = ((offset.x - midX) / midX) * 8f
                        tryAwaitRelease()
                        rotX = 0f
                        rotY = 0f
                        isPressed = 0f
                    },
                    onTap = {
                        onClick?.invoke()
                    }
                )
            },
        content = content
    )
}
