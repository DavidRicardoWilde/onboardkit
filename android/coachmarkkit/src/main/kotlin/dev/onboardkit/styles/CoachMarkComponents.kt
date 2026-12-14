package dev.onboardkit.styles

import android.graphics.BlurMaskFilter
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.os.Build
import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.absoluteOffset
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.onboardkit.CoachMarkLayout
import dev.onboardkit.CoachMarkProgressIndicator
import dev.onboardkit.CoachMarkStyleScope
import dev.onboardkit.R
import kotlin.math.roundToInt

// The parts the built-in styles share: the dim with its hole, the ring, the
// arrow, step dots, the primary button with its dwell countdown, and the
// auto-dismiss bar. All positions are in the overlay's pixels.

/** Fills the overlay with [color], leaving a hole over [spot]. A tap on it runs [onTap]. */
@Composable
internal fun CoachMarkDim(
    color: Color,
    spot: CoachMarkLayout.Box,
    cornerRadius: Float,
    onTap: () -> Unit,
    feather: Dp = 0.dp,
) {
    Canvas(
        modifier = Modifier
            .fillMaxSize()
            .graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)
            .pointerInput(onTap) { detectTapGestures { onTap() } },
    ) {
        drawRect(color)
        val blur = feather.toPx()
        if (blur > 0f && Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            // A soft edge: the hole is punched with a blurred shape.
            drawIntoCanvas { canvas ->
                val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
                    xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_OUT)
                    maskFilter = BlurMaskFilter(blur, BlurMaskFilter.Blur.NORMAL)
                }
                canvas.nativeCanvas.drawRoundRect(
                    spot.left, spot.top, spot.right, spot.bottom, cornerRadius, cornerRadius, paint,
                )
            }
        } else {
            drawRoundRect(
                color = Color.Transparent,
                topLeft = Offset(spot.left, spot.top),
                size = Size(spot.width, spot.height),
                cornerRadius = CornerRadius(cornerRadius),
                blendMode = BlendMode.Clear,
            )
        }
    }
}

/** The ring of light just outside the spotlight. */
@Composable
internal fun CoachMarkRing(spot: CoachMarkLayout.Box, cornerRadius: Float, color: Color, width: Dp) {
    Canvas(modifier = Modifier.fillMaxSize()) {
        val ring = width.toPx()
        drawRoundRect(
            color = color,
            topLeft = Offset(spot.left - ring / 2, spot.top - ring / 2),
            size = Size(spot.width + ring, spot.height + ring),
            cornerRadius = CornerRadius(cornerRadius + ring / 2),
            style = Stroke(ring),
        )
    }
}

/** The small triangle that joins a card to its target, overlapping the card by a pixel so no seam shows. */
internal fun DrawScope.coachMarkArrow(layout: CoachMarkLayout, metrics: CoachMarkLayout.Metrics, color: Color) {
    val half = metrics.arrowWidth / 2
    val base = layout.arrowBaseY
    val (tip, joint) = when (layout.edge) {
        CoachMarkLayout.Edge.Below -> base - metrics.arrowHeight to base + 1
        CoachMarkLayout.Edge.Above -> base + metrics.arrowHeight to base - 1
    }
    drawPath(
        Path().apply {
            moveTo(layout.arrowX, tip)
            lineTo(layout.arrowX + half, joint)
            lineTo(layout.arrowX - half, joint)
            close()
        },
        color,
    )
}

/** Places content at [box]'s top-left corner, in the overlay's pixels. */
internal fun Modifier.at(left: Float, top: Float): Modifier =
    absoluteOffset { IntOffset(left.roundToInt(), top.roundToInt()) }

/** Progress dots: the current step is a wider pill in the accent. */
@Composable
internal fun CoachMarkStepDots(scope: CoachMarkStyleScope, inactive: Color) {
    val label = scope.positionLabel()
    Row(
        modifier = Modifier.semantics { contentDescription = label },
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        repeat(scope.count) { index ->
            Box(
                modifier = Modifier
                    .size(width = if (index == scope.index) 18.dp else 6.dp, height = 6.dp)
                    .background(if (index == scope.index) scope.accent else inactive, CircleShape),
            )
        }
    }
}

/** Segmented progress: one bar per step, filled up to the current one. */
@Composable
internal fun CoachMarkSegments(scope: CoachMarkStyleScope, inactive: Color) {
    val label = scope.positionLabel()
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .semantics { contentDescription = label },
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        repeat(scope.count) { index ->
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(4.dp)
                    .background(if (index <= scope.index) scope.accent else inactive, CircleShape),
            )
        }
    }
}

/**
 * The button that moves the tour on. While the minimum dwell runs it is
 * disabled, says "Next in 3", and fills from the start edge; a light tick
 * marks the moment it enables.
 */
@Composable
@Suppress("LongParameterList")
internal fun CoachMarkPrimaryButton(
    scope: CoachMarkStyleScope,
    fill: Color,
    label: Color,
    waitingLabel: Color,
    modifier: Modifier = Modifier,
    height: Dp = 50.dp,
) {
    val enabled = scope.canAdvance
    val haptics = LocalHapticFeedback.current
    var wasEnabled by remember(scope.index) { mutableStateOf(enabled) }
    LaunchedEffect(enabled) {
        if (enabled && !wasEnabled) haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        wasEnabled = enabled
    }
    val textColor by animateColorAsState(if (enabled) label else waitingLabel, label = "label")
    Box(
        modifier = modifier
            .heightIn(min = height)
            .clip(CircleShape)
            .background(if (enabled) fill else waitingLabel.copy(alpha = 0.08f))
            .drawBehind {
                if (!enabled) drawRect(fill.copy(alpha = 0.28f), size = size.copy(width = size.width * scope.dwellProgress))
            }
            .clickable(
                enabled = enabled,
                role = Role.Button,
                interactionSource = remember { MutableInteractionSource() },
                indication = ripple(color = label),
                onClick = scope::next,
            )
            .padding(horizontal = 20.dp)
            .testTag("coachMark.next"),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = scope.primaryLabel(),
            color = textColor,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

/** A plain text button: Back, Skip, Not now. */
@Composable
internal fun CoachMarkTextButton(text: String, color: Color, tag: String, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .heightIn(min = 48.dp)
            .clip(CircleShape)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 8.dp)
            .testTag(tag),
        contentAlignment = Alignment.Center,
    ) {
        Text(text, color = color, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
    }
}

/** The step's own action, as a filled pill. */
@Composable
internal fun CoachMarkActionButton(
    scope: CoachMarkStyleScope,
    fill: Color,
    label: Color,
    modifier: Modifier = Modifier,
) {
    val action = scope.step.action ?: return
    Box(
        modifier = modifier
            .heightIn(min = 50.dp)
            .clip(CircleShape)
            .background(fill)
            .clickable(role = Role.Button, onClick = scope::runAction)
            .padding(horizontal = 16.dp)
            .testTag("coachMark.action"),
        contentAlignment = Alignment.Center,
    ) {
        Text(action.label, color = label, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

/** The time left before auto-dismiss, as a bar along the bottom that drains from the end. */
@Composable
internal fun BoxScope.CoachMarkAutoDismissBar(scope: CoachMarkStyleScope, color: Color, drawsRing: Boolean = false) {
    val progress = scope.autoDismissProgress ?: return
    val indicator = scope.autoDismissIndicator
    if (indicator == CoachMarkProgressIndicator.Hidden) return
    if (drawsRing && indicator == CoachMarkProgressIndicator.Ring) return
    Box(
        modifier = Modifier
            .align(Alignment.BottomStart)
            .fillMaxWidth(progress)
            .height(3.dp)
            .background(color),
    )
}

/** Standalone bar, for styles whose text sits on the dim. */
@Composable
internal fun CoachMarkAutoDismissLine(progress: Float, color: Color) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(3.dp)
            .clip(CircleShape),
    ) {
        Box(
            modifier = Modifier
                .fillMaxHeight()
                .fillMaxWidth(progress)
                .background(color),
        )
    }
}

/** Skip tour, as a pill floating on the dim. */
@Composable
internal fun CoachMarkSkipPill(onClick: () -> Unit, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .heightIn(min = 36.dp)
            .clip(CircleShape)
            // Nearly opaque, so page text under the dim doesn't show through and look cut by the pill.
            .background(Color(0xF5342C44))
            .border(1.dp, Color.White.copy(alpha = 0.35f), CircleShape)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 14.dp)
            .testTag("coachMark.skip"),
        contentAlignment = Alignment.Center,
    ) {
        Text(stringResource(R.string.coachMark_skipTour), color = Color.White, fontWeight = FontWeight.SemiBold)
    }
}

/** A blurred shape of [color] behind the content, [spread] beyond it. */
internal fun Modifier.softScrim(color: Color, spread: Dp, radius: Dp): Modifier = drawBehind {
    val grow = spread.toPx()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        drawIntoCanvas { canvas ->
            val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
                this.color = color.toArgb()
                maskFilter = BlurMaskFilter(grow * 0.8f, BlurMaskFilter.Blur.NORMAL)
            }
            canvas.nativeCanvas.drawRoundRect(
                -grow, -grow, size.width + grow, size.height + grow, radius.toPx(), radius.toPx(), paint,
            )
        }
    } else {
        drawRoundRect(color, Offset(-grow, -grow), Size(size.width + grow * 2, size.height + grow * 2), CornerRadius(radius.toPx()))
    }
}
