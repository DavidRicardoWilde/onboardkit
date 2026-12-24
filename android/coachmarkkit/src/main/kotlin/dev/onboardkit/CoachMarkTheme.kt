package dev.onboardkit

import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.takeOrElse
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * The colours and shapes the built-in styles draw with. Colours left
 * [Color.Unspecified] come from the Material theme.
 *
 * ```kotlin
 * CompositionLocalProvider(LocalCoachMarkTheme provides CoachMarkTheme(accent = Orange)) { … }
 * ```
 *
 * @param dim The dim over the rest of the screen.
 * @param deepDim The deeper dim of the cutout style, where text sits on it.
 * @param ring The ring around the spotlight.
 * @param surface The card's and sheet's background; the Material surface if unspecified.
 * @param accent Eyebrows, step dots and progress; the Material primary if unspecified.
 * @param primaryFill The primary button and the popover's bubble; deep plum (pale lilac in dark mode) if unspecified.
 * @param primaryLabel Text on [primaryFill].
 * @param cardBorder The hairline around the onboarding cards in the app's layout; onSurface at 8% if unspecified.
 * @param done The tick of a finished task on the `AllTasks` setup card; the accent if unspecified.
 * @param secondaryText Secondary text on the setup checklist's card and list; onSurfaceVariant if unspecified.
 */
@Immutable
public data class CoachMarkTheme(
    val dim: Color = Color(0xFF1C1628).copy(alpha = 0.66f),
    val deepDim: Color = Color(0xFF0E0B14).copy(alpha = 0.93f),
    val ring: Color = Color.White.copy(alpha = 0.95f),
    val ringWidth: Dp = 3.dp,
    val surface: Color = Color.Unspecified,
    val accent: Color = Color.Unspecified,
    val primaryFill: Color = Color.Unspecified,
    val primaryLabel: Color = Color.Unspecified,
    val cornerRadius: Dp = 26.dp,
    val cardBorder: Color = Color.Unspecified,
    val done: Color = Color.Unspecified,
    val secondaryText: Color = Color.Unspecified,
) {
    public companion object {
        public val Plum: Color = Color(0xFF2E2640)
        public val PlumDark: Color = Color(0xFFECE6F6)
        public val PlumLabelDark: Color = Color(0xFF221B30)
    }
}

/** The theme the built-in styles read. */
public val LocalCoachMarkTheme: androidx.compose.runtime.ProvidableCompositionLocal<CoachMarkTheme> =
    staticCompositionLocalOf { CoachMarkTheme() }

/** [CoachMarkTheme] with every colour filled in. */
@Immutable
internal data class ResolvedCoachMarkTheme(
    val dim: Color,
    val deepDim: Color,
    val ring: Color,
    val ringWidth: Dp,
    val surface: Color,
    val onSurface: Color,
    val onSurfaceVariant: Color,
    val accent: Color,
    val primaryFill: Color,
    val primaryLabel: Color,
    val cornerRadius: Dp,
    val cardBorder: Color,
    val done: Color,
)

@Composable
internal fun CoachMarkTheme.resolve(): ResolvedCoachMarkTheme {
    val colors = MaterialTheme.colorScheme
    val surface = surface.takeOrElse { colors.surface }
    val dark = surface.luminance() < 0.5f
    return ResolvedCoachMarkTheme(
        dim = dim,
        deepDim = deepDim,
        ring = ring,
        ringWidth = ringWidth,
        surface = surface,
        onSurface = colors.onSurface,
        onSurfaceVariant = colors.onSurfaceVariant,
        accent = accent.takeOrElse { colors.primary },
        primaryFill = primaryFill.takeOrElse { if (dark) CoachMarkTheme.PlumDark else CoachMarkTheme.Plum },
        primaryLabel = primaryLabel.takeOrElse { if (dark) CoachMarkTheme.PlumLabelDark else Color.White },
        cornerRadius = cornerRadius,
        cardBorder = cardBorder.takeOrElse { colors.onSurface.copy(alpha = 0.08f) },
        done = done.takeOrElse { accent.takeOrElse { colors.primary } },
    )
}

/** [resolve] with the setup checklist's own secondary text colour. */
@Composable
internal fun CoachMarkTheme.resolveForChecklist(): ResolvedCoachMarkTheme {
    val resolved = resolve()
    return resolved.copy(onSurfaceVariant = secondaryText.takeOrElse { resolved.onSurfaceVariant })
}
