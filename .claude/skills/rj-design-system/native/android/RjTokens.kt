// Made by scripts/build-tokens.mjs from assets/tokens.css. Change the values there, not here.
package design.rj

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class RjColors(
    val bg: Color,
    val surface: Color,
    val surface2: Color,
    val tint: Color,
    val text: Color,
    val muted: Color,
    val faint: Color,
    val accent: Color,
    val accentHover: Color,
    val accentInk: Color,
    val accentSoft: Color,
    val line: Color,
    val lineStrong: Color,
    val field: Color,
    val ok: Color,
    val okSoft: Color,
    val warn: Color,
    val warnSoft: Color,
    val bad: Color,
    val badSoft: Color,
    val badInk: Color,
    val c1: Color,
    val c2: Color,
    val c3: Color,
    val c4: Color,
    val g1: Color,
    val g2: Color,
    val g3: Color,
    val g4: Color,
    val g5: Color,
    val g6: Color,
    val g7: Color,
    val glass: Color,
    val backdrop: Color,
)

val RjLight = RjColors(
    bg = Color(0xFFF5F3F6),
    surface = Color(0xFFFFFFFF),
    surface2 = Color(0xFFEAE6ED),
    tint = Color(0xFFFBE4EF),
    text = Color(0xFF1E1A22),
    muted = Color(0xFF5E5866),
    faint = Color(0xFF6A6373),
    accent = Color(0xFFA8316F),
    accentHover = Color(0xFF8A2459),
    accentInk = Color(0xFFFFFFFF),
    accentSoft = Color(0xFFFBE4EF),
    line = Color(0xFFDFDAE3),
    lineStrong = Color(0xFFBDB5C5),
    field = Color(0xFF857C90),
    ok = Color(0xFF1B6B43),
    okSoft = Color(0xFFDDF2E6),
    warn = Color(0xFF8A5200),
    warnSoft = Color(0xFFFCEBCF),
    bad = Color(0xFFB3261E),
    badSoft = Color(0xFFFBE3E0),
    badInk = Color(0xFFFFFFFF),
    c1 = Color(0xFFB83A78),
    c2 = Color(0xFFB9770E),
    c3 = Color(0xFF2F6FC4),
    c4 = Color(0xFF1F8A5B),
    g1 = Color(0xFFFFB067),
    g2 = Color(0xFFEE6B62),
    g3 = Color(0xFFA8386F),
    g4 = Color(0xFF6A2A63),
    g5 = Color(0xFFB0406F),
    g6 = Color(0xFF7A2E66),
    g7 = Color(0xFF4A1F52),
    glass = Color(0xE6FFFFFF),
    backdrop = Color(0x802A1326),
)

val RjDark = RjColors(
    bg = Color(0xFF241B2B),
    surface = Color(0xFF33283C),
    surface2 = Color(0xFF43364E),
    tint = Color(0xFF4B1C35),
    text = Color(0xFFF4F0F6),
    muted = Color(0xFFC9C0D1),
    faint = Color(0xFFB5ABBF),
    accent = Color(0xFFFFA9D0),
    accentHover = Color(0xFFFFC4DF),
    accentInk = Color(0xFF2A1326),
    accentSoft = Color(0xFF4B1C35),
    line = Color(0xFF4A3B55),
    lineStrong = Color(0xFF6D5C7A),
    field = Color(0xFF9A89A8),
    ok = Color(0xFF8ADBAE),
    okSoft = Color(0xFF1D4434),
    warn = Color(0xFFF2C078),
    warnSoft = Color(0xFF4A3517),
    bad = Color(0xFFFFB0A8),
    badSoft = Color(0xFF552A2C),
    badInk = Color(0xFF2A1326),
    c1 = Color(0xFFD85C99),
    c2 = Color(0xFFBF8220),
    c3 = Color(0xFF4F8BE0),
    c4 = Color(0xFF35A06C),
    g1 = Color(0xFFFFB067),
    g2 = Color(0xFFEE6B62),
    g3 = Color(0xFFA8386F),
    g4 = Color(0xFF6A2A63),
    g5 = Color(0xFFB0406F),
    g6 = Color(0xFF7A2E66),
    g7 = Color(0xFF4A1F52),
    glass = Color(0xEB33283C),
    backdrop = Color(0x802A1326),
)

/** A hue names one thing (a project, a team) and follows it everywhere. */
enum class RjHue(val text: Color, val textDark: Color, val soft: Color, val softDark: Color, val from: Color, val to: Color) {
    Rose(Color(0xFFA8316F), Color(0xFFFFA9D0), Color(0xFFFBE4EF), Color(0xFF4B1C35), Color(0xFF6A2A63), Color(0xFFA8386F)),
    Vermilion(Color(0xFFA63A24), Color(0xFFFFB59B), Color(0xFFFBE7E0), Color(0xFF4A2218), Color(0xFF9A3320), Color(0xFFBA5524)),
    Bronze(Color(0xFF7A4E08), Color(0xFFF1C57E), Color(0xFFF7EAD2), Color(0xFF46340F), Color(0xFF9A6408), Color(0xFF6E4606)),
    Green(Color(0xFF23693A), Color(0xFF97DDA9), Color(0xFFE1F1E5), Color(0xFF1D4229), Color(0xFF2B7A42), Color(0xFF19502E)),
    Blue(Color(0xFF2F4F8A), Color(0xFFA9C4F5), Color(0xFFE4EAF6), Color(0xFF233556), Color(0xFF2B4A80), Color(0xFF4C6DA3)),
    Indigo(Color(0xFF4F40B5), Color(0xFFC3BAFF), Color(0xFFEAE7FB), Color(0xFF322A66), Color(0xFF5C4CC2), Color(0xFF372A86)),
}

object RjSpace {
    val s1 = 4.dp
    val s2 = 8.dp
    val s3 = 12.dp
    val s4 = 16.dp
    val s5 = 20.dp
    val s6 = 24.dp
    val s8 = 32.dp
    val s10 = 40.dp
    val s12 = 48.dp
    val s14 = 56.dp
    val s20 = 80.dp
}

object RjRadius {
    val small = 10.dp
    val field = 14.dp
    val group = 20.dp
    val card = 28.dp
    val hero = 40.dp
}

/** Phone sizes, in sp so that the phone's text setting works. */
object RjSize {
    val small = 15.sp
    val body = 17.sp
    val lead = 18.sp
    val title = 22.sp
    val view = 26.sp
    val section = 32.sp
    val page = 38.sp
}
