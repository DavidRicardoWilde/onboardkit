package dev.onboardkit

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp

/**
 * Every task of a setup checklist, by section, for a sheet or a settings
 * page. Done tasks are ticked, locked ones say what they wait on, and the
 * rest open their screen.
 *
 * ```kotlin
 * if (showSetupSheet) {
 *     ModalBottomSheet(onDismissRequest = { showSetupSheet = false }) {
 *         SetupChecklistList(setup, onSelect = { open(it.id) })
 *     }
 * }
 * ```
 *
 * @param showHideButton Adds "Hide the setup card" at the end.
 */
@Composable
public fun SetupChecklistList(
    checklist: SetupChecklist,
    onSelect: (SetupChecklistItem) -> Unit,
    modifier: Modifier = Modifier,
    showHideButton: Boolean = true,
    theme: CoachMarkTheme = LocalCoachMarkTheme.current,
) {
    val resolved = theme.resolveForChecklist()
    Column(modifier = modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(22.dp)) {
        checklist.sections.forEach { section ->
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (section.title != null) {
                    Column(Modifier.padding(horizontal = 4.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            section.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = resolved.onSurface,
                            modifier = Modifier.semantics { heading() },
                        )
                        section.note?.let {
                            Text(it, style = MaterialTheme.typography.bodyMedium, color = resolved.onSurfaceVariant)
                        }
                    }
                }
                Column(Modifier.fillMaxWidth().onboardingCard(resolved, 18.dp)) {
                    section.items.forEachIndexed { index, item ->
                        if (index > 0) {
                            HorizontalDivider(
                                modifier = Modifier.padding(start = 62.dp),
                                color = resolved.onSurface.copy(alpha = 0.08f),
                            )
                        }
                        SetupChecklistRow(checklist, item, resolved, onSelect)
                    }
                }
            }
        }
        if (showHideButton && !checklist.isHiddenByUser) {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                OnboardingTextButton(
                    text = stringResource(R.string.onboarding_checklist_hide),
                    color = resolved.onSurfaceVariant,
                    tag = "setupChecklist.list.hide",
                    onClick = checklist::hide,
                )
            }
        }
    }
}

@Composable
private fun SetupChecklistRow(
    checklist: SetupChecklist,
    item: SetupChecklistItem,
    theme: ResolvedCoachMarkTheme,
    onSelect: (SetupChecklistItem) -> Unit,
) {
    val locked = checklist.isLocked(item)
    val doneLabel = stringResource(R.string.coachMark_done)
    val lockedLabel = stringResource(R.string.onboarding_locked)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp)
            .clickable(enabled = !item.isDone && !locked, role = Role.Button) { onSelect(item) }
            .semantics {
                if (item.isDone) stateDescription = doneLabel else if (locked) stateDescription = lockedLabel
            }
            .padding(horizontal = 14.dp, vertical = 12.dp)
            .testTag("setupChecklist.item.${item.id}"),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        SetupChecklistMark(item, locked, theme)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                item.title,
                fontWeight = FontWeight.SemiBold,
                color = if (item.isDone || locked) theme.onSurfaceVariant else theme.onSurface,
                textDecoration = if (item.isDone) TextDecoration.LineThrough else null,
            )
            val line = if (locked && item.lockedNote != null) item.lockedNote else item.detail
            line?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = theme.onSurfaceVariant) }
        }
        when {
            item.isDone -> Text(
                doneLabel,
                color = if (item.isSkipped) theme.onSurfaceVariant else theme.accent,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
            )
            !locked -> OnboardingChevron(theme.onSurfaceVariant.copy(alpha = 0.6f), Modifier.mirrorInRtl())
        }
    }
}

/** The status circle at the start of a row: ticked, passed over, locked or open. */
@Composable
private fun SetupChecklistMark(item: SetupChecklistItem, isLocked: Boolean, theme: ResolvedCoachMarkTheme) {
    val base = Modifier.padding(horizontal = 7.dp).size(26.dp)
    when {
        item.isDone && item.isSkipped -> Box(
            base.background(theme.onSurfaceVariant.copy(alpha = 0.35f), CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            OnboardingDashGlyph(Color.White, 18.dp)
        }
        item.isDone -> Box(base.background(theme.accent, CircleShape), contentAlignment = Alignment.Center) {
            OnboardingCheckGlyph(Color.White, 18.dp)
        }
        isLocked -> Box(base.background(theme.onSurface.copy(alpha = 0.06f), CircleShape), contentAlignment = Alignment.Center) {
            OnboardingLockGlyph(theme.onSurfaceVariant)
        }
        else -> Box(base.border(2.dp, theme.accent.copy(alpha = 0.6f), CircleShape))
    }
}
