package dev.onboardkit

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

/** How [SetupChecklistCard] lays out a checklist in progress. */
public enum class SetupChecklistCardStyle {
    /** Compact: progress and the next task only. The default. */
    NextTask,

    /** Every task in order, with a Start button on the next one. */
    AllTasks,
}

/**
 * The setup checklist as a card on a home screen: progress, the next task,
 * and a way to see them all. When every task is done it thanks the person
 * once, then disappears.
 *
 * ```kotlin
 * SetupChecklistCard(setup, onSelect = { open(it.id) }, onShowAll = { showSetupSheet = true })
 * ```
 *
 * Pass `style = SetupChecklistCardStyle.AllTasks` to list every task on the
 * card instead of only the next one.
 *
 * The card draws nothing when the checklist is hidden or finished, so it can
 * sit in a `Column` or a `LazyColumn` item unconditionally.
 *
 * @param title The card's heading; "Finish setting up" if null.
 * @param completionTitle The thank-you heading; "You're all set" if null.
 * @param completionMessage A line under the thank-you heading. Optional.
 * @param onSelect Opens the screen that does a task.
 * @param onShowAll Opens the full list, usually [SetupChecklistList] in a sheet. Without it the card has no "See all" button.
 * @param allowsHiding Whether the card has a close button that hides it for good.
 * @param style The next task only, or every task.
 * @param eyebrow The small line over the heading in [SetupChecklistCardStyle.AllTasks]; "Get started" if null.
 */
@Composable
@Suppress("LongParameterList")
public fun SetupChecklistCard(
    checklist: SetupChecklist,
    onSelect: (SetupChecklistItem) -> Unit,
    modifier: Modifier = Modifier,
    title: String? = null,
    completionTitle: String? = null,
    completionMessage: String? = null,
    onShowAll: (() -> Unit)? = null,
    theme: CoachMarkTheme = LocalCoachMarkTheme.current,
    allowsHiding: Boolean = true,
    style: SetupChecklistCardStyle = SetupChecklistCardStyle.NextTask,
    eyebrow: String? = null,
) {
    val resolved = theme.resolveForChecklist()
    AnimatedContent(
        targetState = checklist.cardState,
        transitionSpec = { fadeIn() togetherWith fadeOut() },
        modifier = modifier,
        label = "setupChecklist",
    ) { state ->
        when (state) {
            SetupChecklist.CardState.Active -> when (style) {
                SetupChecklistCardStyle.NextTask ->
                    ProgressCard(checklist, resolved, title, onSelect, onShowAll, allowsHiding)
                SetupChecklistCardStyle.AllTasks -> {
                    val hideLabel = stringResource(R.string.onboarding_checklist_hide)
                    val hideButton: (@Composable () -> Unit)? =
                        if (allowsHiding) ({ HideButton(checklist, resolved, hideLabel) }) else null
                    SetupChecklistFullCard(checklist, resolved, title, eyebrow, onSelect, onShowAll, hideButton)
                }
            }
            SetupChecklist.CardState.Complete -> CompleteCard(checklist, resolved, completionTitle, completionMessage)
            SetupChecklist.CardState.Hidden -> Spacer(Modifier)
        }
    }
}

@Composable
private fun HideButton(checklist: SetupChecklist, theme: ResolvedCoachMarkTheme, hideLabel: String) {
    Box(
        modifier = Modifier
            .offset(x = 8.dp)
            .size(48.dp)
            .clip(CircleShape)
            .clickable(role = Role.Button, onClick = checklist::hide)
            .semantics { contentDescription = hideLabel }
            .testTag("setupChecklist.hide"),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(
            Modifier
                .size(30.dp)
                .background(theme.onSurface.copy(alpha = 0.06f), CircleShape),
        ) {
            val a = size.width * 0.36f
            val b = size.width * 0.64f
            val stroke = 2.dp.toPx()
            drawLine(theme.onSurfaceVariant, Offset(a, a), Offset(b, b), stroke, StrokeCap.Round)
            drawLine(theme.onSurfaceVariant, Offset(b, a), Offset(a, b), stroke, StrokeCap.Round)
        }
    }
}

@Composable
private fun ProgressCard(
    checklist: SetupChecklist,
    theme: ResolvedCoachMarkTheme,
    title: String?,
    onSelect: (SetupChecklistItem) -> Unit,
    onShowAll: (() -> Unit)?,
    allowsHiding: Boolean,
) {
    val accent = theme.accent
    val progress = stringResource(R.string.onboarding_checklist_progress, checklist.doneCount, checklist.count)
    val hideLabel = stringResource(R.string.onboarding_checklist_hide)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .onboardingCard(theme)
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(verticalAlignment = Alignment.Top) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(progress, color = accent, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Text(
                    text = title ?: stringResource(R.string.onboarding_checklist_title),
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = theme.onSurface,
                    modifier = Modifier.semantics { heading() },
                )
            }
            if (allowsHiding) HideButton(checklist, theme, hideLabel)
        }
        SetupChecklistProgressBar(checklist, theme, progress)
        checklist.nextItem?.let { next ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(accent.copy(alpha = 0.08f))
                    .clickable(role = Role.Button) { onSelect(next) }
                    .padding(12.dp)
                    .testTag("setupChecklist.next"),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                next.icon?.let { OnboardingIconTile(it, accent) }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        stringResource(
                            if (next.isStarted) {
                                R.string.onboarding_checklist_continue
                            } else {
                                R.string.onboarding_checklist_nextUp
                            },
                        ),
                        style = MaterialTheme.typography.labelMedium,
                        color = theme.onSurfaceVariant,
                    )
                    Text(next.title, fontWeight = FontWeight.SemiBold, color = theme.onSurface)
                    next.detail?.let {
                        Text(it, style = MaterialTheme.typography.bodyMedium, color = theme.onSurfaceVariant)
                    }
                }
                OnboardingChevron(theme.onSurfaceVariant.copy(alpha = 0.6f), Modifier.mirrorInRtl())
            }
        }
        if (onShowAll != null) {
            Box(Modifier.offset(x = (-8).dp)) {
                OnboardingTextButton(
                    text = stringResource(R.string.onboarding_checklist_seeAll, checklist.count),
                    color = accent,
                    tag = "setupChecklist.showAll",
                    onClick = onShowAll,
                )
            }
        }
    }
}

@Composable
private fun CompleteCard(
    checklist: SetupChecklist,
    theme: ResolvedCoachMarkTheme,
    title: String?,
    message: String?,
) {
    val haptics = LocalHapticFeedback.current
    LaunchedEffect(Unit) { haptics.performHapticFeedback(HapticFeedbackType.LongPress) }
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .onboardingCard(theme)
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(Modifier.size(40.dp).background(theme.accent, CircleShape), contentAlignment = Alignment.Center) {
                OnboardingCheckGlyph(Color.White, 24.dp)
            }
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = title ?: stringResource(R.string.onboarding_checklist_allSet),
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = theme.onSurface,
                    modifier = Modifier.semantics { heading() },
                )
                message?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = theme.onSurfaceVariant) }
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            checklist.items.forEach { item ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.size(18.dp).background(theme.accent, CircleShape), contentAlignment = Alignment.Center) {
                        OnboardingCheckGlyph(Color.White, 14.dp)
                    }
                    Text(item.title, style = MaterialTheme.typography.bodyMedium, color = theme.onSurface)
                }
            }
        }
        OnboardingPrimaryButton(
            text = stringResource(R.string.coachMark_gotIt),
            tag = "setupChecklist.acknowledge",
            theme = theme,
            modifier = Modifier.fillMaxWidth(),
            onClick = checklist::acknowledgeCompletion,
        )
    }
}

/** One segment per task, filled for the tasks that are done. */
@Composable
internal fun SetupChecklistProgressBar(checklist: SetupChecklist, theme: ResolvedCoachMarkTheme, label: String) {
    Row(
        modifier = Modifier.fillMaxWidth().semantics { contentDescription = label },
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        checklist.items.forEach { item ->
            Box(
                Modifier
                    .weight(1f)
                    .height(6.dp)
                    .background(if (item.isDone) theme.accent else theme.onSurface.copy(alpha = 0.12f), CircleShape),
            )
        }
    }
}

/** Flips a drawn glyph in right-to-left layouts. */
@Composable
internal fun Modifier.mirrorInRtl(): Modifier =
    if (LocalLayoutDirection.current == LayoutDirection.Rtl) scale(scaleX = -1f, scaleY = 1f) else this
