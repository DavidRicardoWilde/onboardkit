package dev.onboardkit

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import kotlin.time.Duration

/**
 * One stop of a tour: which control to point at and what to say about it.
 *
 * ```kotlin
 * CoachMarkStep(
 *     target = "switcher",
 *     eyebrow = "Other lists",
 *     title = "Switch lists here",
 *     message = "Each list is one part of your plan.",
 * )
 * ```
 *
 * @param target The id given to the control with `Modifier.coachMarkTarget(id)`.
 * @param eyebrow A short label over the title, in the accent colour.
 * @param shape The spotlight's outline around the control.
 * @param accent This step's accent, in place of the theme's.
 * @param action A button that ends the tour and does something, such as "Add one now".
 * @param minimumDwell This step's minimum time before Next, in place of the tour's.
 * @param prepare Brings the control on screen before the step shows, such as
 *   a scroll to it. The tour runs it on a later turn of the main thread, and
 *   skips it if the tour has ended or moved on by then. It then waits up to
 *   [CoachMarkTiming.patience] for the control rather than passing the step
 *   over, keeping the screen dimmed between steps.
 */
@Immutable
public data class CoachMarkStep(
    val target: String,
    val title: String,
    val message: String,
    val eyebrow: String? = null,
    val shape: CoachMarkSpotShape = CoachMarkSpotShape.Circle,
    val accent: Color? = null,
    val action: CoachMarkAction? = null,
    val minimumDwell: Duration? = null,
    val prepare: (() -> Unit)? = null,
)

/** A step's own button. It ends the tour, then runs [perform]. */
@Immutable
public class CoachMarkAction(public val label: String, public val perform: () -> Unit)

/** The spotlight's outline around the control. */
@Immutable
public sealed interface CoachMarkSpotShape {
    /** For round buttons. */
    public data object Circle : CoachMarkSpotShape

    /** For pill buttons and search fields. */
    public data object Capsule : CoachMarkSpotShape

    /** For cards and rows, matching their corner radius. */
    public data class RoundedRect(val cornerRadius: Dp) : CoachMarkSpotShape
}

internal fun CoachMarkSpotShape.inPixels(density: Float): CoachMarkLayout.SpotShape = when (this) {
    CoachMarkSpotShape.Circle -> CoachMarkLayout.SpotShape.Circle
    CoachMarkSpotShape.Capsule -> CoachMarkLayout.SpotShape.Capsule
    is CoachMarkSpotShape.RoundedRect -> CoachMarkLayout.SpotShape.RoundedRect(cornerRadius.value * density)
}
