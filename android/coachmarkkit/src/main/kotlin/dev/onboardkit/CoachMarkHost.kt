package dev.onboardkit

import android.view.View
import android.view.accessibility.AccessibilityManager
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.toSize
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlin.math.roundToInt

/**
 * Draws [tour] while it runs. Put it anywhere in the screen that owns the
 * tour; it draws in its own window, over sheets and dialogs too, and takes
 * no space in your layout.
 *
 * ```kotlin
 * Box {
 *     ListsScreen()
 *     CoachMarkHost(tour, style = CoachMarkStyle.Sheet)
 * }
 * ```
 *
 * Back on the device skips a tour, as Skip tour does. Between steps, while a
 * step's `prepare` brings its control into view, a style that blocks the
 * screen keeps it dimmed and untouchable.
 */
@Composable
public fun CoachMarkHost(
    tour: CoachMarkTour,
    style: CoachMarkStyle = CoachMarkStyle.SpotlightCard,
    theme: CoachMarkTheme = LocalCoachMarkTheme.current,
) {
    if (tour.phase == CoachMarkTour.Phase.Idle) return
    val hostView = LocalView.current
    var overlay by remember { mutableStateOf(hostView.windowOverlay()) }
    val currentOverlay by rememberUpdatedState(overlay)
    TrackEnvironment(tour)
    // A screen that closes mid-tour takes its tour with it, unrecorded, so it shows again next time.
    DisposableEffect(tour) { onDispose { tour.cancel() } }
    LaunchedEffect(tour) {
        while (tour.phase != CoachMarkTour.Phase.Idle) {
            withFrameNanos { now ->
                val frame = currentOverlay
                tour.container = frame.size
                tour.update(now) { step -> CoachMarkTargets.bounds(step.target)?.translate(-frame.origin) }
            }
        }
    }
    val target = tour.target?.takeIf { tour.showsTarget }
    val resolved = theme.resolve()
    CompositionLocalProvider(LocalCoachMarkTheme provides theme, LocalResolvedTheme provides resolved) {
        if (style.blocksInteraction) {
            // The same popup between steps, so the dim doesn't flicker as the next control scrolls in.
            if (target != null || tour.isBetweenSteps) {
                BlockingOverlay(tour, style, target, resolved, hostView, overlay, onOverlay = { overlay = it })
            }
        } else if (target != null) {
            PassThroughOverlay(tour, style, target, resolved, hostView, overlay)
        }
    }
}

/**
 * A full-window popup that dims the screen and takes every touch. With no
 * [target], between steps, it draws only the dim, and a tap on it does nothing.
 */
@Composable
@Suppress("LongParameterList")
private fun BlockingOverlay(
    tour: CoachMarkTour,
    style: CoachMarkStyle,
    target: Rect?,
    theme: ResolvedCoachMarkTheme,
    hostView: View,
    overlay: Overlay,
    onOverlay: (Overlay) -> Unit,
) {
    Popup(
        popupPositionProvider = FullWindow,
        onDismissRequest = tour::skip,
        properties = PopupProperties(focusable = true, clippingEnabled = false),
    ) {
        val popupView = LocalView.current
        Box(
            modifier = Modifier
                .fillMaxSize()
                .onGloballyPositioned {
                    onOverlay(Overlay(it.positionInWindow() + popupView.windowOriginOnScreen(), it.size.toSize()))
                }
                .trackTouches(tour),
        ) {
            if (target == null) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(theme.dim)
                        .pointerInput(Unit) { detectTapGestures { } },
                )
                return@Box
            }
            val scope = remember(tour, target, overlay, theme.accent) {
                CoachMarkStyleScope(
                    tour = tour,
                    target = target,
                    container = overlay.size,
                    safeArea = hostView.safeAreaIn(overlay.origin, overlay.size),
                    themeAccent = theme.accent,
                    onInteractiveBounds = {},
                )
            }
            style.Content(scope)
        }
    }
}

/**
 * For styles that let touches through: a popup the size of the part the
 * style reports with `setInteractiveBounds`, showing that part of a drawing
 * made for the whole window. Touches anywhere else reach the app.
 */
@Composable
@Suppress("LongParameterList")
private fun PassThroughOverlay(
    tour: CoachMarkTour,
    style: CoachMarkStyle,
    target: Rect,
    theme: ResolvedCoachMarkTheme,
    hostView: View,
    overlay: Overlay,
) {
    var bounds by remember(tour.index) { mutableStateOf<Rect?>(null) }
    val scope = remember(tour, target, overlay.size, theme.accent) {
        CoachMarkStyleScope(
            tour = tour,
            target = target,
            container = overlay.size,
            safeArea = hostView.safeAreaIn(overlay.origin, overlay.size),
            themeAccent = theme.accent,
            onInteractiveBounds = { if (bounds != it) bounds = it },
        )
    }
    val window = bounds ?: Rect(Offset.Zero, Size(1f, 1f))
    val density = LocalDensity.current
    Popup(
        popupPositionProvider = remember(window) { AtOffset(IntOffset(window.left.roundToInt(), window.top.roundToInt())) },
        properties = PopupProperties(focusable = false, clippingEnabled = false),
    ) {
        Layout(
            content = {
                Box(
                    modifier = with(density) {
                        Modifier
                            .size(overlay.size.width.toDp(), overlay.size.height.toDp())
                            .trackTouches(tour)
                    },
                ) { style.Content(scope) }
            },
        ) { measurables, _ ->
            val placeable = measurables.first().measure(
                Constraints.fixed(overlay.size.width.roundToInt(), overlay.size.height.roundToInt()),
            )
            val width = window.width.roundToInt().coerceAtLeast(1)
            val height = window.height.roundToInt().coerceAtLeast(1)
            layout(width, height) {
                placeable.place(-window.left.roundToInt(), -window.top.roundToInt())
            }
        }
    }
}

/** Keeps the tour told whether the app is in front and whether TalkBack runs. */
@Composable
private fun TrackEnvironment(tour: CoachMarkTour) {
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    val state by lifecycle.currentStateFlow.collectAsStateWithLifecycle()
    tour.isAppActive = state.isAtLeast(Lifecycle.State.RESUMED)
    val context = LocalContext.current
    val accessibility = remember(context) { context.getSystemService(AccessibilityManager::class.java) }
    tour.isAccessibilityRunning = accessibility?.isTouchExplorationEnabled == true
}

/** Notes whether a finger is down, without taking the touch, so auto-dismiss can pause. */
private fun Modifier.trackTouches(tour: CoachMarkTour): Modifier = pointerInput(tour) {
    awaitPointerEventScope {
        while (true) {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            tour.isTouching = event.changes.any { it.pressed }
        }
    }
}

/** The drawing surface's origin on screen and its size, in pixels. */
private data class Overlay(val origin: Offset, val size: Size)

private fun View.windowOverlay() = Overlay(windowOriginOnScreen(), Size(rootView.width.toFloat(), rootView.height.toFloat()))

/**
 * The host window's system bars and cutout, as insets of an overlay that
 * starts at [origin] on screen and is [size] pixels.
 */
private fun View.safeAreaIn(origin: Offset, size: Size): CoachMarkLayout.Insets {
    val insets = ViewCompat.getRootWindowInsets(this)
        ?.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
        ?: return CoachMarkLayout.Insets()
    val host = windowOriginOnScreen()
    val root = rootView
    val safeLeft = host.x + insets.left - origin.x
    val safeTop = host.y + insets.top - origin.y
    val safeRight = host.x + root.width - insets.right - origin.x
    val safeBottom = host.y + root.height - insets.bottom - origin.y
    return CoachMarkLayout.Insets(
        left = safeLeft.coerceAtLeast(0f),
        top = safeTop.coerceAtLeast(0f),
        right = (size.width - safeRight).coerceAtLeast(0f),
        bottom = (size.height - safeBottom).coerceAtLeast(0f),
    )
}

/** The resolved theme, for the built-in styles. */
internal val LocalResolvedTheme = staticCompositionLocalOf<ResolvedCoachMarkTheme> {
    error("Built-in coach mark styles are drawn by CoachMarkHost")
}

/** Puts the popup at the window's origin, so it can cover all of it. */
private object FullWindow : PopupPositionProvider {
    override fun calculatePosition(
        anchorBounds: IntRect,
        windowSize: IntSize,
        layoutDirection: LayoutDirection,
        popupContentSize: IntSize,
    ): IntOffset = IntOffset.Zero
}

private class AtOffset(private val offset: IntOffset) : PopupPositionProvider {
    override fun calculatePosition(
        anchorBounds: IntRect,
        windowSize: IntSize,
        layoutDirection: LayoutDirection,
        popupContentSize: IntSize,
    ): IntOffset = offset
}
