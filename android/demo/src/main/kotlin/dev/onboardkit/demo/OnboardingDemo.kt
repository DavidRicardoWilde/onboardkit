package dev.onboardkit.demo

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccountCircle
import androidx.compose.material.icons.outlined.Create
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.Face
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import dev.onboardkit.FirstUseGuideView
import dev.onboardkit.InMemoryCoachMarkStore
import dev.onboardkit.InMemoryNudgeStore
import dev.onboardkit.Milestone
import dev.onboardkit.NudgeCard
import dev.onboardkit.OnboardingChoice
import dev.onboardkit.OnboardingChoiceList
import dev.onboardkit.OnboardingPage
import dev.onboardkit.SetupChecklistCard
import dev.onboardkit.SetupChecklistCardStyle
import dev.onboardkit.SetupChecklistItem
import dev.onboardkit.SetupChecklistList
import dev.onboardkit.SkipConfirmation
import dev.onboardkit.SkipConsequence
import dev.onboardkit.TeachingEmptyState
import dev.onboardkit.rememberFirstUseGuide
import dev.onboardkit.rememberNudge
import dev.onboardkit.rememberSetupChecklist

private enum class Stage { Pregnant, Born, Caregiver }
private enum class Screen { Home, Checklist, Page, Skip, Milestone }

/**
 * Every onboarding component on one sample home screen, with buttons for the
 * full-screen ones. Nothing is remembered between launches.
 */
@Composable
fun OnboardingDemo(onClose: () -> Unit) {
    var screen by remember { mutableStateOf(Screen.Home) }
    var done by remember { mutableStateOf(setOf<String>()) }
    var records by remember { mutableIntStateOf(0) }
    var taps by remember { mutableIntStateOf(0) }
    var stage by remember { mutableStateOf<Stage?>(null) }

    val setupStore = remember { InMemoryCoachMarkStore() }
    val setup = rememberSetupChecklist(
        id = "demo.setup",
        items = listOf(
            SetupChecklistItem("profile", "Add a profile", "Name and birthday", Icons.Outlined.Face, "profile" in done),
            SetupChecklistItem("family", "Create your family", "Under a minute", Icons.Outlined.Person, "family" in done),
            SetupChecklistItem(
                "invite", "Invite a caregiver", "Send a link", Icons.Outlined.Email, "invite" in done,
                requires = "family", lockedNote = "Needs a family first",
            ),
            SetupChecklistItem("backup", "Turn on backup", "Keeps records if you change phones", Icons.Outlined.Warning, "backup" in done),
        ),
        store = setupStore,
    )
    var cardStyle by remember { mutableStateOf(SetupChecklistCardStyle.NextTask) }
    val guide = rememberFirstUseGuide(
        id = "demo.guide",
        steps = listOf("Find somewhere quiet", "Tap the circle each time you feel a move", "Tap Finish when you're done"),
        store = remember { InMemoryCoachMarkStore() },
    )
    val nudge = rememberNudge(id = "demo.backup", store = remember { InMemoryNudgeStore() })
    LaunchedEffect(Unit) { guide.advanceTo(1) }

    BackHandler { if (screen == Screen.Home) onClose() else screen = Screen.Home }

    Surface(color = MaterialTheme.colorScheme.background, modifier = Modifier.fillMaxSize()) {
        Column(Modifier.safeDrawingPadding()) {
            when (screen) {
                Screen.Home -> Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Text("Onboarding", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(cardStyle == SetupChecklistCardStyle.NextTask, { cardStyle = SetupChecklistCardStyle.NextTask }, { Text("Next task") })
                        FilterChip(cardStyle == SetupChecklistCardStyle.AllTasks, { cardStyle = SetupChecklistCardStyle.AllTasks }, { Text("All tasks") })
                    }
                    SetupChecklistCard(
                        checklist = setup,
                        onSelect = { done = done + it.id },
                        completionMessage = "Everyone now sees the same record.",
                        onShowAll = { screen = Screen.Checklist },
                        style = cardStyle,
                    )
                    NudgeCard(
                        nudge = nudge,
                        condition = records >= 3,
                        title = "$records records, only on this phone",
                        message = "Turn on backup so a lost or new phone doesn't lose them.",
                        actionLabel = "Back up now",
                        onAction = { done = done + "backup" },
                        icon = Icons.Outlined.Warning,
                        footnote = "Asks once more after a week, then only in Settings.",
                    )
                    OutlinedButton(onClick = { records++ }) { Text("Log a record ($records)") }

                    Header("Learn by doing")
                    FirstUseGuideView(guide, title = "Your first count")
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = {
                            taps++
                            guide.advanceTo(2)
                        }) { Text("Tap ($taps)") }
                        OutlinedButton(onClick = { guide.finish() }, enabled = taps > 0) { Text("Finish") }
                        TextButton(onClick = {
                            taps = 0
                            guide.reset()
                            guide.advanceTo(1)
                        }) { Text("Reset") }
                    }

                    Header("Empty state that teaches")
                    TeachingEmptyState(
                        icon = Icons.Outlined.Create,
                        title = "Moments worth sharing",
                        message = "Write a line, add a photo, mark a first.",
                        actionLabel = "Write the first entry",
                        onAction = {},
                        secondaryLabel = "Create a family to share",
                        onSecondary = {},
                        footnote = "Entries stay private until you create a family.",
                        modifier = Modifier.background(MaterialTheme.colorScheme.surface, RoundedCornerShape(22.dp)),
                    )

                    Header("Full screen")
                    TextButton(onClick = { screen = Screen.Page }) { Text("Two paths with a choice") }
                    TextButton(onClick = { screen = Screen.Skip }) { Text("Before you skip") }
                    TextButton(onClick = { screen = Screen.Milestone }) { Text("First win") }
                    TextButton(onClick = {
                        setup.reset()
                        done = emptySet()
                        nudge.reset()
                        records = 0
                    }) { Text("Reset everything", color = Color(0xFFE5484D)) }
                }
                Screen.Checklist -> Column(Modifier.verticalScroll(rememberScrollState())) {
                    Text(
                        "Set up",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(start = 20.dp, top = 16.dp),
                    )
                    SetupChecklistList(setup, onSelect = { done = done + it.id })
                }
                Screen.Page -> OnboardingPage(
                    eyebrow = "Step 1",
                    title = "Where are you in the journey?",
                    message = "Home fills with the cards that fit, and changes with you later.",
                    actionLabel = "Set up · about 2 min",
                    actionEnabled = stage != null,
                    onAction = { screen = Screen.Home },
                    secondaryLabel = "Explore the app first",
                    onSecondary = { screen = Screen.Skip },
                    footnote = "Home keeps a short setup list until you're done.",
                ) {
                    OnboardingChoiceList(
                        choices = listOf(
                            OnboardingChoice(Stage.Pregnant, "Pregnant", "Week by week support", Icons.Outlined.Favorite),
                            OnboardingChoice(Stage.Born, "Baby is here", "Feeds, sleep and diapers", Icons.Outlined.Home, badge = "Most people"),
                            OnboardingChoice(Stage.Caregiver, "Caregiver", "Join through an invite", Icons.Outlined.AccountCircle),
                        ),
                        selection = stage,
                        onSelect = { stage = it },
                    )
                }
                Screen.Skip -> SkipConfirmation(
                    title = "Explore first? Sure.",
                    message = "Here's what waits until you finish. You can do each from Home later.",
                    consequences = listOf(
                        SkipConsequence("profile", Icons.Outlined.Face, "No profile yet", "Records need someone to belong to."),
                        SkipConsequence("family", Icons.Outlined.Person, "No family", "Your partner won't see what you log."),
                        SkipConsequence("backup", Icons.Outlined.Warning, "Backup is off", "Records stay only on this phone."),
                    ),
                    continueLabel = "Quick start · 30 seconds",
                    onContinue = { screen = Screen.Page },
                    onSkip = { screen = Screen.Home },
                    skipLabel = "Explore anyway",
                )
                Screen.Milestone -> Milestone(
                    title = "First feed logged",
                    message = "That's the whole loop. Next time it's one tap from Home.",
                    actionLabel = "Invite family",
                    onAction = { screen = Screen.Home },
                    secondaryLabel = "Just me for now",
                    onSecondary = { screen = Screen.Home },
                ) {
                    Text(
                        "Bottle · 90 ml · 10:40",
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier
                            .background(MaterialTheme.colorScheme.onSurface.copy(alpha = 0.06f), CircleShape)
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun Header(text: String) {
    Text(
        text.uppercase(),
        style = MaterialTheme.typography.labelMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
    )
}
