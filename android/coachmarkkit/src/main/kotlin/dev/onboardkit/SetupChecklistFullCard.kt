package dev.onboardkit

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.intl.LocaleList
import androidx.compose.ui.text.toUpperCase
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * The [SetupChecklistCardStyle.AllTasks] card: a heading with a count, one
 * progress bar, and every task in order. The next one has a Start (or
 * Continue) button.
 */
@Composable
@Suppress("LongParameterList")
internal fun SetupChecklistFullCard(
    checklist: SetupChecklist,
    theme: ResolvedCoachMarkTheme,
    title: String?,
    eyebrow: String?,
    onSelect: (SetupChecklistItem) -> Unit,
    onShowAll: (() -> Unit)?,
    hideButton: (@Composable () -> Unit)?,
) {
    val next = checklist.nextItem
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .onboardingCard(theme, cornerRadius = 28.dp, elevation = 0.dp)
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Header(checklist, theme, title, eyebrow, hideButton)
        // The count in the header says the same, so the bar has no description.
        Box(
            Modifier
                .fillMaxWidth()
                .height(6.dp)
                .background(theme.onSurfaceVariant.copy(alpha = 0.16f), CircleShape),
        ) {
            Box(
                Modifier
                    .fillMaxWidth(checklist.progress.toFloat())
                    .fillMaxHeight()
                    .background(theme.accent, CircleShape),
            )
        }
        checklist.items.forEach { item ->
            TaskRow(item, theme, isNext = item.id == next?.id, isLocked = checklist.isLocked(item), onSelect = onSelect)
        }
        if (onShowAll != null) {
            Box(Modifier.offset(x = (-8).dp)) {
                OnboardingTextButton(
                    text = stringResource(R.string.onboarding_checklist_seeAll, checklist.count),
                    color = theme.accent,
                    tag = "setupChecklist.showAll",
                    onClick = onShowAll,
                )
            }
        }
    }
}

@Composable
private fun Header(
    checklist: SetupChecklist,
    theme: ResolvedCoachMarkTheme,
    title: String?,
    eyebrow: String?,
    hideButton: (@Composable () -> Unit)?,
) {
    val progress = stringResource(R.string.onboarding_checklist_progress, checklist.doneCount, checklist.count)
    Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(
            modifier = Modifier.weight(1f).semantics(mergeDescendants = true) { heading() },
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Text(
                text = (eyebrow ?: stringResource(R.string.onboarding_checklist_getStarted)).toUpperCase(LocaleList.current),
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                letterSpacing = 0.8.sp,
                color = theme.accent,
            )
            Text(
                text = title ?: stringResource(R.string.onboarding_checklist_title),
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
                color = theme.onSurface,
            )
        }
        Text(
            text = stringResource(R.string.onboarding_checklist_count, checklist.doneCount, checklist.count),
            style = MaterialTheme.typography.labelLarge,
            color = theme.onSurfaceVariant,
            modifier = Modifier
                .semantics { contentDescription = progress }
                .background(MaterialTheme.colorScheme.surfaceContainerHighest, CircleShape)
                .padding(horizontal = 12.dp, vertical = 6.dp),
        )
        hideButton?.invoke()
    }
}

@Composable
private fun TaskRow(
    item: SetupChecklistItem,
    theme: ResolvedCoachMarkTheme,
    isNext: Boolean,
    isLocked: Boolean,
    onSelect: (SetupChecklistItem) -> Unit,
) {
    // At large font scales the button goes under the words, not beside them.
    val stacksButton = LocalDensity.current.fontScale >= 1.5f
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        StatusMark(item, theme, isNext, isLocked)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            TaskText(item, theme, isNext, isLocked)
            if (isNext && stacksButton) StartButton(item, theme, onSelect)
        }
        if (isNext && !stacksButton) StartButton(item, theme, onSelect)
    }
}

@Composable
private fun TaskText(item: SetupChecklistItem, theme: ResolvedCoachMarkTheme, isNext: Boolean, isLocked: Boolean) {
    val status = when {
        item.isDone && item.isSkipped -> stringResource(R.string.onboarding_checklist_skipped)
        item.isDone -> stringResource(R.string.coachMark_done)
        isLocked -> stringResource(R.string.onboarding_locked)
        item.isStarted -> stringResource(R.string.onboarding_checklist_inProgress)
        else -> null
    }
    val isQuiet = !isNext && !item.isDone && !item.isStarted
    Column(
        modifier = Modifier.semantics(mergeDescendants = true) { status?.let { stateDescription = it } },
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            text = item.title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold,
            color = if (isQuiet) theme.onSurfaceVariant else theme.onSurface,
        )
        val line = if (isLocked && item.lockedNote != null) item.lockedNote else item.detail
        line?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = theme.onSurfaceVariant) }
    }
}

@Composable
private fun StartButton(item: SetupChecklistItem, theme: ResolvedCoachMarkTheme, onSelect: (SetupChecklistItem) -> Unit) {
    Button(
        onClick = { onSelect(item) },
        colors = ButtonDefaults.buttonColors(containerColor = theme.primaryFill, contentColor = theme.primaryLabel),
        contentPadding = PaddingValues(horizontal = 18.dp, vertical = 8.dp),
        modifier = Modifier.heightIn(min = 40.dp).testTag("setupChecklist.next"),
    ) {
        Text(
            text = stringResource(
                if (item.isStarted) R.string.onboarding_checklist_continueButton else R.string.onboarding_checklist_start,
            ),
            fontWeight = FontWeight.SemiBold,
        )
    }
}

/** The circle at the start of a row: ticked, passed over, locked, begun or open. */
@Composable
private fun StatusMark(item: SetupChecklistItem, theme: ResolvedCoachMarkTheme, isNext: Boolean, isLocked: Boolean) {
    val neutral = theme.onSurfaceVariant
    Box(Modifier.size(26.dp), contentAlignment = Alignment.Center) {
        when {
            item.isDone -> {
                val fill = if (item.isSkipped) neutral.copy(alpha = 0.35f) else theme.done
                Canvas(Modifier.fillMaxSize()) { drawCircle(fill) }
                if (item.isSkipped) OnboardingDashGlyph(Color.White, 18.dp) else OnboardingCheckGlyph(Color.White, 18.dp)
            }
            isLocked -> {
                Canvas(Modifier.fillMaxSize()) { drawCircle(neutral.copy(alpha = 0.16f)) }
                OnboardingLockGlyph(neutral)
            }
            else -> {
                val color = if (isNext || item.isStarted) theme.accent else neutral.copy(alpha = 0.55f)
                Canvas(Modifier.fillMaxSize()) {
                    val width = 2.dp.toPx()
                    val radius = (size.minDimension - width) / 2f
                    // Twelve dashes round the circle, or a solid ring once begun.
                    val segment = (2 * Math.PI * radius).toFloat() / 12f
                    val dashes = PathEffect.dashPathEffect(floatArrayOf(segment * 0.56f, segment * 0.44f))
                    drawCircle(color, radius, style = Stroke(width, cap = StrokeCap.Butt, pathEffect = if (item.isStarted) null else dashes))
                }
            }
        }
    }
}
