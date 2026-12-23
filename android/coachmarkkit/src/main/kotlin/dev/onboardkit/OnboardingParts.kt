package dev.onboardkit

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// The parts the onboarding components share: the filled primary button, the
// tinted icon tile, the card background and a few small drawn glyphs. They read
// CoachMarkTheme, so the components match the coach marks.

/** The filled pill button: Continue, Back up now, Create family. */
@Composable
internal fun OnboardingPrimaryButton(
    text: String,
    tag: String,
    theme: ResolvedCoachMarkTheme,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    onClick: () -> Unit,
) {
    Box(
        modifier = modifier
            .heightIn(min = 50.dp)
            .clip(CircleShape)
            .background(if (enabled) theme.primaryFill else theme.onSurface.copy(alpha = 0.08f))
            .clickable(enabled = enabled, role = Role.Button, onClick = onClick)
            .padding(horizontal = 20.dp, vertical = 8.dp)
            .testTag(tag),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = text,
            color = if (enabled) theme.primaryLabel else theme.onSurfaceVariant,
            fontWeight = FontWeight.SemiBold,
            textAlign = TextAlign.Center,
            maxLines = 2,
        )
    }
}

/** A plain text button: Not now, See all, Skip for now. */
@Composable
internal fun OnboardingTextButton(text: String, color: Color, tag: String, onClick: () -> Unit) {
    dev.onboardkit.styles.CoachMarkTextButton(text = text, color = color, tag = tag, onClick = onClick)
}

/** An icon on a rounded tile tinted with the accent. */
@Composable
internal fun OnboardingIconTile(icon: ImageVector, accent: Color, size: Dp = 40.dp) {
    Box(
        modifier = Modifier
            .size(size)
            .background(accent.copy(alpha = 0.14f), RoundedCornerShape(size * 0.3f)),
        contentAlignment = Alignment.Center,
    ) {
        Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(size * 0.5f))
    }
}

/** The background of a card in the app's layout: the surface with a hairline edge. */
internal fun Modifier.onboardingCard(theme: ResolvedCoachMarkTheme, cornerRadius: Dp = 22.dp, elevation: Dp = 4.dp): Modifier {
    val shape = RoundedCornerShape(cornerRadius)
    return this
        .shadow(elevation, shape, ambientColor = Color.Black.copy(alpha = 0.06f), spotColor = Color.Black.copy(alpha = 0.06f))
        .background(theme.surface, shape)
        .border(BorderStroke(1.dp, theme.cardBorder), shape)
}

/** A tick, drawn in [color], filling the canvas. */
@Composable
internal fun OnboardingCheckGlyph(color: Color, size: Dp, modifier: Modifier = Modifier) {
    Canvas(modifier.size(size)) { drawCheck(color) }
}

/** A dash, for a task that was passed over. */
@Composable
internal fun OnboardingDashGlyph(color: Color, size: Dp, modifier: Modifier = Modifier) {
    Canvas(modifier.size(size)) {
        val y = this.size.height / 2f
        val w = this.size.width
        drawLine(color, Offset(w * 0.25f, y), Offset(w * 0.75f, y), strokeWidth = w * 0.13f, cap = StrokeCap.Round)
    }
}

internal fun DrawScope.drawCheck(color: Color) {
    val w = size.width
    val h = size.height
    val path = Path().apply {
        moveTo(w * 0.2f, h * 0.52f)
        lineTo(w * 0.42f, h * 0.72f)
        lineTo(w * 0.8f, h * 0.3f)
    }
    drawPath(path, color, style = Stroke(width = w * 0.13f, cap = StrokeCap.Round, join = StrokeJoin.Round))
}

/** A chevron pointing to the end, mirrored in right-to-left layouts by the caller. */
@Composable
internal fun OnboardingChevron(color: Color, modifier: Modifier = Modifier) {
    Canvas(modifier.size(14.dp)) {
        val w = size.width
        val h = size.height
        val path = Path().apply {
            moveTo(w * 0.35f, h * 0.2f)
            lineTo(w * 0.65f, h * 0.5f)
            lineTo(w * 0.35f, h * 0.8f)
        }
        drawPath(path, color, style = Stroke(width = w * 0.14f, cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
}

/** A padlock, for tasks that wait on another. */
@Composable
internal fun OnboardingLockGlyph(color: Color, modifier: Modifier = Modifier) {
    Canvas(modifier.size(12.dp)) {
        val w = size.width
        val h = size.height
        drawArc(
            color = color,
            startAngle = 180f,
            sweepAngle = 180f,
            useCenter = false,
            topLeft = Offset(w * 0.25f, h * 0.05f),
            size = androidx.compose.ui.geometry.Size(w * 0.5f, h * 0.6f),
            style = Stroke(width = w * 0.12f),
        )
        drawLine(color, Offset(w * 0.25f, h * 0.35f), Offset(w * 0.25f, h * 0.5f), strokeWidth = w * 0.12f)
        drawLine(color, Offset(w * 0.75f, h * 0.35f), Offset(w * 0.75f, h * 0.5f), strokeWidth = w * 0.12f)
        drawRoundRect(
            color = color,
            topLeft = Offset(w * 0.12f, h * 0.45f),
            size = androidx.compose.ui.geometry.Size(w * 0.76f, h * 0.5f),
            cornerRadius = androidx.compose.ui.geometry.CornerRadius(w * 0.1f),
        )
    }
}
