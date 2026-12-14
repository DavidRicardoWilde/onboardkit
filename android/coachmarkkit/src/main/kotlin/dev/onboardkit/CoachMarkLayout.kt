package dev.onboardkit

import kotlin.math.max
import kotlin.math.min

/**
 * Where a coach mark draws its spotlight, card, arrow and Skip tour button,
 * worked out from the target's bounds and the window it is drawn in.
 *
 * Plain geometry in pixels with no Compose types, so custom styles can reuse
 * it and every placement rule is unit tested. The SwiftUI `CoachMarkLayout`
 * follows the same rules with the same numbers.
 *
 * All boxes share one coordinate space: the coach mark's full-window popup.
 * The spotlight sits just outside the target. The card goes under it when it
 * fits above the bottom safe area, else over it, else on the side with more
 * room; it never leaves the safe area, and the arrow sits on the card's edge
 * under (or over) the target's centre, clear of the rounded corners. Skip
 * tour sits in the top left corner unless that covers the spotlight or the
 * card, then in the top right corner, and only when both are taken on the
 * far side of the card, where it would sit on the page's content.
 */
public data class CoachMarkLayout(
    val spot: Box,
    val spotCornerRadius: Float,
    val card: Box,
    val edge: Edge,
    val arrowX: Float,
    /** The arrow's base, on the card's top edge ([Edge.Below]) or bottom edge ([Edge.Above]). */
    val arrowBaseY: Float,
    val skip: Box?,
) {
    public enum class Edge {
        /** The card is under the target: the arrow sits on its top edge. */
        Below,

        /** The card is over the target: the arrow sits on its bottom edge. */
        Above,
    }

    /** The spotlight's outline, in pixels. */
    public sealed interface SpotShape {
        public data object Circle : SpotShape
        public data object Capsule : SpotShape
        public data class RoundedRect(val cornerRadius: Float) : SpotShape
    }

    public data class Box(val left: Float, val top: Float, val width: Float, val height: Float) {
        val right: Float get() = left + width
        val bottom: Float get() = top + height
        val centerX: Float get() = left + width / 2
        val centerY: Float get() = top + height / 2

        public fun outset(by: Float): Box = Box(left - by, top - by, width + by * 2, height + by * 2)

        public fun intersects(other: Box): Boolean =
            left < other.right && other.left < right && top < other.bottom && other.top < bottom
    }

    public data class Insets(
        val left: Float = 0f,
        val top: Float = 0f,
        val right: Float = 0f,
        val bottom: Float = 0f,
    )

    /** Spacing in pixels. The defaults are the spotlight card's, in dp at density 1. */
    public data class Metrics(
        val gutter: Float = 20f,
        val maxCardWidth: Float = 360f,
        val spotPadding: Float = 8f,
        val gap: Float = 14f,
        val arrowWidth: Float = 16f,
        val arrowHeight: Float = 8f,
        /** Keeps the arrow clear of the card's rounded corners. */
        val arrowInset: Float = 28f,
        val skipTop: Float = 4f,
        val skipSpacing: Float = 12f,
    ) {
        /** These metrics, read as dp, in pixels at [density]. */
        public fun scaled(density: Float): Metrics = Metrics(
            gutter = gutter * density,
            maxCardWidth = maxCardWidth * density,
            spotPadding = spotPadding * density,
            gap = gap * density,
            arrowWidth = arrowWidth * density,
            arrowHeight = arrowHeight * density,
            arrowInset = arrowInset * density,
            skipTop = skipTop * density,
            skipSpacing = skipSpacing * density,
        )
    }

    public companion object {
        /** The card's width before its height is known. */
        public fun cardWidth(containerWidth: Float, safeArea: Insets, metrics: Metrics = Metrics()): Float {
            val room = containerWidth - safeArea.left - safeArea.right - metrics.gutter * 2
            return max(0f, min(metrics.maxCardWidth, room))
        }

        /**
         * Null when the target is empty or its centre is off the window, so a
         * coach mark never dims the screen with nothing to point at. Pass
         * [skipWidth] and [skipHeight] to place a Skip tour button, and
         * [preferredEdge] to try one side first.
         */
        @Suppress("LongParameterList")
        public fun of(
            target: Box,
            containerWidth: Float,
            containerHeight: Float,
            safeArea: Insets,
            cardHeight: Float,
            shape: SpotShape = SpotShape.Circle,
            preferredEdge: Edge = Edge.Below,
            skipWidth: Float? = null,
            skipHeight: Float = 0f,
            metrics: Metrics = Metrics(),
        ): CoachMarkLayout? {
            val hasSize = target.width > 0f && target.height > 0f && containerWidth > 0f && containerHeight > 0f
            val onScreen = target.centerX in 0f..containerWidth && target.centerY in 0f..containerHeight
            if (!hasSize || !onScreen) return null

            val spot = spotBox(target, shape, metrics.spotPadding)
            val width = cardWidth(containerWidth, safeArea, metrics)
            val minLeft = safeArea.left + metrics.gutter
            val maxLeft = containerWidth - safeArea.right - metrics.gutter - width
            val left = (target.centerX - width / 2).coerceIn(minLeft, max(minLeft, maxLeft))

            val lowest = containerHeight - safeArea.bottom - metrics.gutter
            val highest = safeArea.top + metrics.gutter
            val reach = metrics.gap + metrics.arrowHeight
            val belowTop = spot.bottom + reach
            val aboveTop = spot.top - reach - cardHeight
            val fitsBelow = belowTop + cardHeight <= lowest
            val fitsAbove = aboveTop >= highest
            val roomier = if (lowest - spot.bottom >= spot.top - highest) Edge.Below else Edge.Above
            val edge = when (preferredEdge) {
                Edge.Below -> if (fitsBelow) Edge.Below else if (fitsAbove) Edge.Above else roomier
                Edge.Above -> if (fitsAbove) Edge.Above else if (fitsBelow) Edge.Below else roomier
            }
            val preferredTop = if (edge == Edge.Below) belowTop else aboveTop
            val top = preferredTop.coerceIn(highest, max(highest, lowest - cardHeight))
            val card = Box(left, top, width, cardHeight)

            val arrowMin = left + metrics.arrowInset
            val arrowX = target.centerX.coerceIn(arrowMin, max(arrowMin, card.right - metrics.arrowInset))
            val skip = skipWidth?.let {
                skipBox(it, skipHeight, spot, card, edge, safeArea, containerWidth, containerHeight, metrics)
            }
            return CoachMarkLayout(
                spot = spot,
                spotCornerRadius = cornerRadius(spot, shape, metrics.spotPadding),
                card = card,
                edge = edge,
                arrowX = arrowX,
                arrowBaseY = if (edge == Edge.Below) card.top else card.bottom,
                skip = skip,
            )
        }

        /** The spotlight's box around a target, for styles that draw only the spotlight. */
        public fun spotBox(target: Box, shape: SpotShape, padding: Float = 8f): Box = when (shape) {
            SpotShape.Circle -> {
                val diameter = max(target.width, target.height) + padding
                Box(target.centerX - diameter / 2, target.centerY - diameter / 2, diameter, diameter)
            }
            SpotShape.Capsule, is SpotShape.RoundedRect -> target.outset(padding / 2)
        }

        /** The spotlight's corner radius for a box made by [spotBox]. */
        public fun cornerRadius(spot: Box, shape: SpotShape, padding: Float = 8f): Float = when (shape) {
            SpotShape.Circle -> spot.width / 2
            SpotShape.Capsule -> min(spot.width, spot.height) / 2
            is SpotShape.RoundedRect -> shape.cornerRadius + padding / 2
        }

        @Suppress("LongParameterList")
        private fun skipBox(
            width: Float,
            height: Float,
            spot: Box,
            card: Box,
            edge: Edge,
            safeArea: Insets,
            containerWidth: Float,
            containerHeight: Float,
            metrics: Metrics,
        ): Box {
            val top = safeArea.top + metrics.skipTop
            val corners = listOf(
                Box(safeArea.left + metrics.gutter, top, width, height),
                Box(containerWidth - safeArea.right - metrics.gutter - width, top, width, height),
            )
            val spotZone = spot.outset(metrics.skipSpacing)
            corners.firstOrNull { !it.intersects(spotZone) && !it.intersects(card) }?.let { return it }
            val beyond = if (edge == Edge.Below) {
                card.bottom + metrics.skipSpacing
            } else {
                card.top - metrics.skipSpacing - height
            }
            val maxTop = max(safeArea.top, containerHeight - safeArea.bottom - height)
            return Box(card.left, beyond.coerceIn(safeArea.top, maxTop), width, height)
        }
    }
}
