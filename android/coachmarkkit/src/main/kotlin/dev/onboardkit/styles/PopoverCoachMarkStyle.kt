package dev.onboardkit.styles

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import dev.onboardkit.CoachMarkLayout
import dev.onboardkit.CoachMarkProgressIndicator
import dev.onboardkit.CoachMarkStyle
import dev.onboardkit.CoachMarkStyleScope
import dev.onboardkit.LocalResolvedTheme
import dev.onboardkit.R
import dev.onboardkit.ResolvedCoachMarkTheme

/**
 * A small bubble pointing at the control, with no dim and nothing blocked.
 * Best for a single hint while the user keeps working, often with auto-dismiss.
 */
public class PopoverCoachMarkStyle : CoachMarkStyle {
    override val blocksInteraction: Boolean get() = false

    @Composable
    override fun Content(scope: CoachMarkStyleScope) {
        val theme = LocalResolvedTheme.current
        val density = LocalDensity.current
        val metrics = remember(density) {
            CoachMarkLayout.Metrics(
                gutter = 16f,
                maxCardWidth = 300f,
                spotPadding = 0f,
                gap = 6f,
                arrowWidth = 18f,
                arrowHeight = 9f,
                arrowInset = 22f,
            ).scaled(density.density)
        }
        key(scope.index) {
            var height by remember { mutableIntStateOf(0) }
            val layout = CoachMarkLayout.of(
                target = scope.target.toBox(),
                containerWidth = scope.container.width,
                containerHeight = scope.container.height,
                safeArea = scope.safeArea,
                cardHeight = height.toFloat(),
                shape = scope.spotShape(density.density),
                metrics = metrics,
            )
            if (layout != null) {
                val measured = height > 0
                // The bubble and its arrow, with room for the shadow, take touches; the rest of the screen doesn't.
                val margin = with(density) { 12.dp.toPx() }
                val card = layout.card
                val interactive = Rect(
                    left = card.left - margin,
                    top = minOf(card.top, layout.arrowBaseY - metrics.arrowHeight) - margin,
                    right = card.right + margin,
                    bottom = maxOf(card.bottom, layout.arrowBaseY + metrics.arrowHeight) + margin,
                )
                LaunchedEffect(interactive, measured) { if (measured) scope.setInteractiveBounds(interactive) }
                if (measured) Canvas(Modifier.fillMaxSize()) { coachMarkArrow(layout, metrics, theme.primaryFill) }
                Box(
                    modifier = Modifier
                        .at(card.left, card.top)
                        .width(with(density) { card.width.toDp() })
                        .onSizeChanged { height = it.height }
                        .alpha(if (measured) 1f else 0f),
                ) {
                    Bubble(scope, theme)
                }
            }
        }
    }
}

@Composable
private fun Bubble(scope: CoachMarkStyleScope, theme: ResolvedCoachMarkTheme) {
    val step = scope.step
    Surface(shape = RoundedCornerShape(16.dp), color = theme.primaryFill, shadowElevation = 10.dp) {
        Box {
            Column(
                modifier = Modifier.padding(start = 16.dp, end = 8.dp, top = 12.dp, bottom = 10.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Row(verticalAlignment = Alignment.Top) {
                    Text(
                        text = buildAnnotatedString {
                            withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(step.title) }
                            append(" ")
                            append(step.message)
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = theme.primaryLabel,
                        modifier = Modifier
                            .weight(1f)
                            .padding(top = 4.dp, end = 8.dp),
                    )
                    CloseButton(scope, theme)
                }
                if (scope.isTour) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = scope.positionLabel(),
                            style = MaterialTheme.typography.bodySmall,
                            color = theme.primaryLabel.copy(alpha = 0.7f),
                        )
                        Spacer(Modifier.weight(1f))
                        if (scope.canGoBack) {
                            CoachMarkTextButton(
                                text = stringResource(R.string.coachMark_back),
                                color = theme.primaryLabel.copy(alpha = 0.75f),
                                tag = "coachMark.back",
                                onClick = scope::back,
                            )
                        }
                        Box(
                            modifier = Modifier
                                .heightIn(min = 48.dp)
                                .clip(CircleShape)
                                .clickable(enabled = scope.canAdvance, role = Role.Button, onClick = scope::next)
                                .padding(horizontal = 8.dp)
                                .testTag("coachMark.next"),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = scope.primaryLabel(),
                                fontWeight = FontWeight.Bold,
                                color = if (scope.canAdvance) scope.accent else theme.primaryLabel.copy(alpha = 0.6f),
                            )
                        }
                    }
                }
            }
            CoachMarkAutoDismissBar(scope, scope.accent, drawsRing = true)
        }
    }
}

/** Close, with the auto-dismiss ring around it when the indicator is [CoachMarkProgressIndicator.Ring]. */
@Composable
private fun CloseButton(scope: CoachMarkStyleScope, theme: ResolvedCoachMarkTheme) {
    val label = stringResource(R.string.coachMark_close)
    val ring = scope.autoDismissProgress?.takeIf { scope.autoDismissIndicator == CoachMarkProgressIndicator.Ring }
    Box(
        modifier = Modifier
            .size(36.dp)
            .clip(CircleShape)
            .clickable(role = Role.Button) { if (scope.isTour) scope.skip() else scope.next() }
            .semantics { contentDescription = label }
            .testTag("coachMark.close"),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(Modifier.size(24.dp)) {
            if (ring != null) {
                drawArc(
                    color = scope.accent,
                    startAngle = -90f,
                    sweepAngle = 360f * ring,
                    useCenter = false,
                    style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round),
                )
            }
            val arm = 4.dp.toPx()
            val stroke = 2.dp.toPx()
            val color = theme.primaryLabel.copy(alpha = 0.75f)
            drawLine(color, Offset(center.x - arm, center.y - arm), Offset(center.x + arm, center.y + arm), stroke, StrokeCap.Round)
            drawLine(color, Offset(center.x + arm, center.y - arm), Offset(center.x - arm, center.y + arm), stroke, StrokeCap.Round)
        }
    }
}
