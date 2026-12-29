// Made by scripts/build-tokens.mjs from assets/tokens.css. Change the values there, not here.
import 'package:flutter/widgets.dart';

class RjColors {
  const RjColors({
    required this.bg,
    required this.surface,
    required this.surface2,
    required this.tint,
    required this.text,
    required this.muted,
    required this.faint,
    required this.accent,
    required this.accentHover,
    required this.accentInk,
    required this.accentSoft,
    required this.line,
    required this.lineStrong,
    required this.field,
    required this.ok,
    required this.okSoft,
    required this.warn,
    required this.warnSoft,
    required this.bad,
    required this.badSoft,
    required this.badInk,
    required this.c1,
    required this.c2,
    required this.c3,
    required this.c4,
    required this.g1,
    required this.g2,
    required this.g3,
    required this.g4,
    required this.g5,
    required this.g6,
    required this.g7,
    required this.glass,
    required this.backdrop,
  });
  final Color bg;
  final Color surface;
  final Color surface2;
  final Color tint;
  final Color text;
  final Color muted;
  final Color faint;
  final Color accent;
  final Color accentHover;
  final Color accentInk;
  final Color accentSoft;
  final Color line;
  final Color lineStrong;
  final Color field;
  final Color ok;
  final Color okSoft;
  final Color warn;
  final Color warnSoft;
  final Color bad;
  final Color badSoft;
  final Color badInk;
  final Color c1;
  final Color c2;
  final Color c3;
  final Color c4;
  final Color g1;
  final Color g2;
  final Color g3;
  final Color g4;
  final Color g5;
  final Color g6;
  final Color g7;
  final Color glass;
  final Color backdrop;

  static const light = RjColors(
    bg: Color(0xFFF5F3F6),
    surface: Color(0xFFFFFFFF),
    surface2: Color(0xFFEAE6ED),
    tint: Color(0xFFFBE4EF),
    text: Color(0xFF1E1A22),
    muted: Color(0xFF5E5866),
    faint: Color(0xFF6A6373),
    accent: Color(0xFFA8316F),
    accentHover: Color(0xFF8A2459),
    accentInk: Color(0xFFFFFFFF),
    accentSoft: Color(0xFFFBE4EF),
    line: Color(0xFFDFDAE3),
    lineStrong: Color(0xFFBDB5C5),
    field: Color(0xFF857C90),
    ok: Color(0xFF1B6B43),
    okSoft: Color(0xFFDDF2E6),
    warn: Color(0xFF8A5200),
    warnSoft: Color(0xFFFCEBCF),
    bad: Color(0xFFB3261E),
    badSoft: Color(0xFFFBE3E0),
    badInk: Color(0xFFFFFFFF),
    c1: Color(0xFFB83A78),
    c2: Color(0xFFB9770E),
    c3: Color(0xFF2F6FC4),
    c4: Color(0xFF1F8A5B),
    g1: Color(0xFFFFB067),
    g2: Color(0xFFEE6B62),
    g3: Color(0xFFA8386F),
    g4: Color(0xFF6A2A63),
    g5: Color(0xFFB0406F),
    g6: Color(0xFF7A2E66),
    g7: Color(0xFF4A1F52),
    glass: Color(0xE6FFFFFF),
    backdrop: Color(0x802A1326),
  );
  static const dark = RjColors(
    bg: Color(0xFF241B2B),
    surface: Color(0xFF33283C),
    surface2: Color(0xFF43364E),
    tint: Color(0xFF4B1C35),
    text: Color(0xFFF4F0F6),
    muted: Color(0xFFC9C0D1),
    faint: Color(0xFFB5ABBF),
    accent: Color(0xFFFFA9D0),
    accentHover: Color(0xFFFFC4DF),
    accentInk: Color(0xFF2A1326),
    accentSoft: Color(0xFF4B1C35),
    line: Color(0xFF4A3B55),
    lineStrong: Color(0xFF6D5C7A),
    field: Color(0xFF9A89A8),
    ok: Color(0xFF8ADBAE),
    okSoft: Color(0xFF1D4434),
    warn: Color(0xFFF2C078),
    warnSoft: Color(0xFF4A3517),
    bad: Color(0xFFFFB0A8),
    badSoft: Color(0xFF552A2C),
    badInk: Color(0xFF2A1326),
    c1: Color(0xFFD85C99),
    c2: Color(0xFFBF8220),
    c3: Color(0xFF4F8BE0),
    c4: Color(0xFF35A06C),
    g1: Color(0xFFFFB067),
    g2: Color(0xFFEE6B62),
    g3: Color(0xFFA8386F),
    g4: Color(0xFF6A2A63),
    g5: Color(0xFFB0406F),
    g6: Color(0xFF7A2E66),
    g7: Color(0xFF4A1F52),
    glass: Color(0xEB33283C),
    backdrop: Color(0x802A1326),
  );
}

/// A hue names one thing (a project, a team) and follows it everywhere.
enum RjHue {
  rose(Color(0xFFA8316F), Color(0xFFFFA9D0), Color(0xFFFBE4EF), Color(0xFF4B1C35), Color(0xFF6A2A63), Color(0xFFA8386F)),
  vermilion(Color(0xFFA63A24), Color(0xFFFFB59B), Color(0xFFFBE7E0), Color(0xFF4A2218), Color(0xFF9A3320), Color(0xFFBA5524)),
  bronze(Color(0xFF7A4E08), Color(0xFFF1C57E), Color(0xFFF7EAD2), Color(0xFF46340F), Color(0xFF9A6408), Color(0xFF6E4606)),
  green(Color(0xFF23693A), Color(0xFF97DDA9), Color(0xFFE1F1E5), Color(0xFF1D4229), Color(0xFF2B7A42), Color(0xFF19502E)),
  blue(Color(0xFF2F4F8A), Color(0xFFA9C4F5), Color(0xFFE4EAF6), Color(0xFF233556), Color(0xFF2B4A80), Color(0xFF4C6DA3)),
  indigo(Color(0xFF4F40B5), Color(0xFFC3BAFF), Color(0xFFEAE7FB), Color(0xFF322A66), Color(0xFF5C4CC2), Color(0xFF372A86));

  const RjHue(this.text, this.textDark, this.soft, this.softDark, this.from, this.to);
  final Color text, textDark, soft, softDark, from, to;
}

abstract final class RjSpace {
  static const double s1 = 4;
  static const double s2 = 8;
  static const double s3 = 12;
  static const double s4 = 16;
  static const double s5 = 20;
  static const double s6 = 24;
  static const double s8 = 32;
  static const double s10 = 40;
  static const double s12 = 48;
  static const double s14 = 56;
  static const double s20 = 80;
}

abstract final class RjRadius {
  static const double small = 10;
  static const double field = 14;
  static const double group = 20;
  static const double card = 28;
  static const double hero = 40;
}

/// Phone sizes. Flutter scales them with the phone's text setting; don't switch that off.
abstract final class RjSize {
  static const double small = 15;
  static const double body = 17;
  static const double lead = 18;
  static const double title = 22;
  static const double view = 26;
  static const double section = 32;
  static const double page = 38;
}
