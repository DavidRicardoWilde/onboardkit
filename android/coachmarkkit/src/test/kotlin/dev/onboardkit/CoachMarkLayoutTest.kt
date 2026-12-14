package dev.onboardkit

import dev.onboardkit.CoachMarkLayout.Box
import dev.onboardkit.CoachMarkLayout.Edge
import dev.onboardkit.CoachMarkLayout.SpotShape
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CoachMarkLayoutTest {
    private val width = 390f
    private val height = 844f
    private val safeArea = CoachMarkLayout.Insets(top = 59f, bottom = 34f)

    private fun layout(
        target: Box,
        cardHeight: Float = 200f,
        preferredEdge: Edge = Edge.Below,
        skipWidth: Float? = null,
    ) = CoachMarkLayout.of(
        target = target,
        containerWidth = width,
        containerHeight = height,
        safeArea = safeArea,
        cardHeight = cardHeight,
        preferredEdge = preferredEdge,
        skipWidth = skipWidth,
        skipHeight = 36f,
    )

    @Test
    fun cardGoesUnderATargetNearTheTop() {
        val layout = checkNotNull(layout(Box(300f, 70f, 44f, 44f)))
        assertEquals(Edge.Below, layout.edge)
        assertTrue(layout.card.top > layout.spot.bottom)
        assertEquals(layout.card.top, layout.arrowBaseY)
    }

    @Test
    fun cardGoesOverATargetNearTheBottom() {
        val layout = checkNotNull(layout(Box(20f, 760f, 44f, 44f)))
        assertEquals(Edge.Above, layout.edge)
        assertTrue(layout.card.bottom < layout.spot.top)
    }

    @Test
    fun preferredEdgeAboveIsUsedWhenItFits() {
        val layout = checkNotNull(layout(Box(100f, 400f, 44f, 44f), cardHeight = 150f, preferredEdge = Edge.Above))
        assertEquals(Edge.Above, layout.edge)
    }

    @Test
    fun cardStaysInsideTheSafeAreaAndArrowClearsCorners() {
        val metrics = CoachMarkLayout.Metrics()
        val layout = checkNotNull(layout(Box(370f, 70f, 20f, 44f)))
        assertTrue(layout.card.right <= width - metrics.gutter)
        assertTrue(layout.arrowX <= layout.card.right - metrics.arrowInset)
    }

    @Test
    fun offScreenOrEmptyTargetsGiveNoLayout() {
        assertNull(layout(Box(500f, 100f, 44f, 44f), cardHeight = 100f))
        assertNull(layout(Box(0f, 0f, 0f, 0f), cardHeight = 100f))
    }

    @Test
    fun spotShapes() {
        val target = Box(0f, 0f, 100f, 40f)
        val circle = CoachMarkLayout.spotBox(target, SpotShape.Circle)
        assertEquals(108f, circle.width)
        assertEquals(54f, CoachMarkLayout.cornerRadius(circle, SpotShape.Circle))
        val capsule = CoachMarkLayout.spotBox(target, SpotShape.Capsule)
        assertEquals(48f, capsule.height)
        assertEquals(24f, CoachMarkLayout.cornerRadius(capsule, SpotShape.Capsule))
        assertEquals(16f, CoachMarkLayout.cornerRadius(capsule, SpotShape.RoundedRect(12f)))
    }

    @Test
    fun skipSitsInTheTopLeftCornerWhenItIsFree() {
        val layout = checkNotNull(layout(Box(170f, 400f, 44f, 44f), skipWidth = 96f))
        assertEquals(Box(20f, 63f, 96f, 36f), layout.skip)
    }

    @Test
    fun skipMovesToTheTopRightCornerWhenTheLeftIsCovered() {
        val layout = checkNotNull(layout(Box(16f, 62f, 44f, 44f), skipWidth = 96f))
        assertEquals(Box(274f, 63f, 96f, 36f), layout.skip)
    }

    @Test
    fun skipMovesBesideTheCardWhenBothCornersAreCovered() {
        val layout = checkNotNull(
            CoachMarkLayout.of(
                target = Box(16f, 62f, 358f, 44f),
                containerWidth = width,
                containerHeight = height,
                safeArea = safeArea,
                cardHeight = 200f,
                shape = SpotShape.RoundedRect(12f),
                skipWidth = 96f,
                skipHeight = 36f,
            ),
        )
        val skip = checkNotNull(layout.skip)
        assertTrue(skip.top > layout.card.bottom)
        assertEquals(layout.card.left, skip.left)
    }
}
