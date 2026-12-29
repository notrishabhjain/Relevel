// RJ design system for Jetpack Compose with Material 3. Needs RjTokens.kt and RjLook.kt, and the Inter files in res/font.
// Material parts stay Material parts: Scaffold, NavigationBar, ModalBottomSheet, Switch, DatePicker, SearchBar. They bring
// predictive Back, edge to edge, large text and TalkBack with them. RjTheme gives them our colours, type and corners.
package design.rj

import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

val LocalRj = staticCompositionLocalOf { RjLight }

/** Wrap the app in this once. Dynamic colour stays off: here a colour has a meaning. Pass Inter as [font], and what the person chose
 *  in settings as [palette], [text] and [fit]. */
@Composable
fun RjTheme(
    dark: Boolean = isSystemInDarkTheme(), font: FontFamily = FontFamily.Default,
    palette: RjPalette = RjPalette.Plum, text: RjText = RjText.Medium, fit: RjFit = RjFit.Compact,
    content: @Composable () -> Unit,
) {
    val c = if (dark) palette.dark else palette.light
    val body = text.body.sp; val small = text.small.sp; val h = text.heads
    val base = if (dark) darkColorScheme() else lightColorScheme()
    val scheme = base.copy(
        primary = c.accent, onPrimary = c.accentInk, primaryContainer = c.accentSoft, onPrimaryContainer = c.accent,
        secondary = c.muted, onSecondary = c.surface, secondaryContainer = c.accentSoft, onSecondaryContainer = c.accent,
        background = c.bg, onBackground = c.text, surface = c.bg, onSurface = c.text, surfaceVariant = c.surface2, onSurfaceVariant = c.muted,
        surfaceContainerLowest = c.surface, surfaceContainerLow = c.surface, surfaceContainer = c.surface, surfaceContainerHigh = c.surface, surfaceContainerHighest = c.surface2,
        outline = c.field, outlineVariant = c.line, error = c.bad, onError = c.badInk, errorContainer = c.badSoft, onErrorContainer = c.bad,
        inverseSurface = c.text, inverseOnSurface = c.bg, scrim = c.backdrop.copy(alpha = 1f),
    )
    fun style(size: androidx.compose.ui.unit.TextUnit, weight: Int, line: Double, track: Double) =
        TextStyle(fontFamily = font, fontSize = size, fontWeight = FontWeight(weight), lineHeight = line.em, letterSpacing = track.em)
    val type = Typography(
        displaySmall = style(RjSize.page * h, 700, 1.04, -0.036), headlineLarge = style(RjSize.section * h, 700, 1.08, -0.036),
        headlineMedium = style(RjSize.view * h, 700, 1.14, -0.028), headlineSmall = style(RjSize.title * h, 700, 1.2, -0.02),
        titleLarge = style(RjSize.title * h, 700, 1.2, -0.02), titleMedium = style(RjSize.lead * h, 600, 1.4, -0.02), titleSmall = style(small, 600, 1.4, 0.0),
        bodyLarge = style(body, 400, 1.5, -0.011), bodyMedium = style(body, 400, 1.5, -0.011), bodySmall = style(small, 400, 1.45, 0.0),
        labelLarge = style(body, 600, 1.2, -0.011), labelMedium = style(small, 600, 1.3, 0.0), labelSmall = style(small, 600, 1.3, 0.0),
    )
    val shapes = Shapes(
        extraSmall = RoundedCornerShape(RjRadius.small), small = RoundedCornerShape(fit.field), medium = RoundedCornerShape(RjRadius.group),
        large = RoundedCornerShape(fit.card), extraLarge = RoundedCornerShape(fit.card),
    )
    CompositionLocalProvider(LocalRj provides c, LocalRjFit provides fit) { MaterialTheme(scheme, shapes, type, content) }
}

enum class RjButtonKind { Primary, Plain, Quiet, Danger }

@Composable
fun RjButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, kind: RjButtonKind = RjButtonKind.Plain, enabled: Boolean = true) {
    val c = LocalRj.current
    val (fill, ink) = when (kind) {
        RjButtonKind.Primary -> c.accent to c.accentInk
        RjButtonKind.Plain -> c.surface2 to c.text
        RjButtonKind.Quiet -> Color.Transparent to c.accent
        RjButtonKind.Danger -> c.bad to c.badInk
    }
    Button(
        onClick, modifier.heightIn(min = LocalRjFit.current.button), enabled, shape = CircleShape,
        colors = ButtonDefaults.buttonColors(fill, ink, fill.copy(alpha = fill.alpha * .5f), ink.copy(alpha = .5f)),
        elevation = null, contentPadding = PaddingValues(horizontal = if (kind == RjButtonKind.Quiet) 12.dp else 24.dp),
    ) { Text(text, style = MaterialTheme.typography.labelLarge) }
}

/** A surface for one subject. No border, no shadow. */
@Composable
fun RjCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) =
    Column(modifier.fillMaxWidth().background(LocalRj.current.surface, RoundedCornerShape(LocalRjFit.current.card)).padding(LocalRjFit.current.s5), content = content)

enum class RjState(val mark: String) { Ok("\u2713"), Warn("!"), Bad("\u2715"), Neutral("\u25CB") }

/** A state is a word and a shape, never colour alone. */
@Composable
fun RjStatus(text: String, state: RjState = RjState.Neutral) {
    val c = LocalRj.current
    val (soft, ink) = when (state) {
        RjState.Ok -> c.okSoft to c.ok
        RjState.Warn -> c.warnSoft to c.warn
        RjState.Bad -> c.badSoft to c.bad
        RjState.Neutral -> c.surface2 to c.muted
    }
    Row(Modifier.background(soft, CircleShape).padding(horizontal = 12.dp, vertical = 4.dp), Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
        Text(state.mark, Modifier.clearAndSetSemantics {}, color = ink, style = MaterialTheme.typography.labelMedium)
        Text(text, color = ink, style = MaterialTheme.typography.labelMedium)
    }
}

/** Label above, hint below, and the problem beside the field until it is solved. */
@Composable
fun RjField(label: String, value: String, onValueChange: (String) -> Unit, modifier: Modifier = Modifier, hint: String? = null, problem: String? = null) {
    Column(modifier, Arrangement.spacedBy(8.dp)) {
        Text(label, style = MaterialTheme.typography.titleSmall)
        OutlinedTextField(
            value, onValueChange,
            Modifier.fillMaxWidth().semantics { if (problem != null) error(problem) },
            singleLine = true, isError = problem != null, shape = RoundedCornerShape(RjRadius.field),
            supportingText = (problem ?: hint)?.let { { Text(it, style = MaterialTheme.typography.bodySmall) } },
            colors = OutlinedTextFieldDefaults.colors(focusedContainerColor = LocalRj.current.surface, unfocusedContainerColor = LocalRj.current.surface, errorContainerColor = LocalRj.current.surface),
        )
    }
}

/** Software proposes, a person decides: what, why, from where, and a way to say no. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun RjSuggestion(title: String, reason: String, sources: List<String>, accept: String, refuse: String, onAccept: () -> Unit, onRefuse: () -> Unit) = RjCard {
    val quiet = LocalRj.current.muted
    Text("Suggested by the system", color = quiet, style = MaterialTheme.typography.labelMedium)
    Text(title, Modifier.padding(top = 16.dp).semantics { heading() }, style = MaterialTheme.typography.titleMedium)
    Text(reason, Modifier.padding(top = 4.dp))
    Text("Based on " + sources.joinToString(), Modifier.padding(vertical = 16.dp), color = quiet, style = MaterialTheme.typography.bodySmall)
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        RjButton(accept, onAccept, kind = RjButtonKind.Primary)
        RjButton(refuse, onRefuse)
    }
}

/** How the parts sit together. Copy it as a start. In the activity call enableEdgeToEdge() first. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RjExampleApp() = RjTheme {
    var tab by remember { mutableIntStateOf(0) }
    var lending by remember { mutableStateOf(false) }
    var card by remember { mutableStateOf("") }
    var problem by remember { mutableStateOf<String?>(null) }
    Scaffold(
        topBar = { TopAppBar({ Text(listOf("Loans", "Search", "You")[tab], Modifier.semantics { heading() }) }) },
        bottomBar = {
            NavigationBar {
                listOf("Loans", "Search", "You").forEachIndexed { i, name ->
                    NavigationBarItem(tab == i, { tab = i }, icon = { Text(listOf("\u2630", "\u2315", "\u25CF")[i], Modifier.clearAndSetSemantics {}) }, label = { Text(name) })
                }
            }
        },
    ) { inset ->
        Column(Modifier.padding(inset).verticalScroll(rememberScrollState()).padding(16.dp), Arrangement.spacedBy(20.dp)) {
            RjCard { Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) { Text("Hammer drill", style = MaterialTheme.typography.titleMedium); RjStatus("On time", RjState.Ok) } }
            RjSuggestion("Move loan 1131 to late", "It was due on Friday and has not been scanned back in.", listOf("card 1131", "counter log"), "Mark as late", "Not late", {}, {})
            RjButton("New loan", { lending = true }, Modifier.fillMaxWidth(), RjButtonKind.Primary)
        }
    }
    if (lending) ModalBottomSheet({ lending = false }) {
        Column(Modifier.padding(horizontal = 24.dp).padding(bottom = 24.dp), Arrangement.spacedBy(20.dp)) {
            Text("New loan", Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
            RjField("Card number", card, { card = it; problem = null }, hint = "Four digits, under the barcode.", problem = problem)
            RjButton("Lend it", { if (card.length == 4 && card.all(Char::isDigit)) lending = false else problem = "Enter the four digits on the card." }, Modifier.fillMaxWidth(), RjButtonKind.Primary)
        }
    }
}
