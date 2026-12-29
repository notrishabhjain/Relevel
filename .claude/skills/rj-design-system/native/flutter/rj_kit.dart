// RJ design system for Flutter with Material 3. Needs rj_tokens.dart beside it, and Inter listed in pubspec.yaml.
// Material parts stay Material parts: NavigationBar, NavigationRail, showModalBottomSheet, Switch, showDatePicker.
// rjTheme gives them our colours, type and corners.
import 'package:flutter/material.dart';
import 'rj_tokens.dart';

extension RjContext on BuildContext {
  RjColors get rj => Theme.of(this).brightness == Brightness.dark ? RjColors.dark : RjColors.light;
}

TextStyle _text(double size, FontWeight weight, double height, double track) =>
    TextStyle(fontFamily: 'Inter', fontSize: size, fontWeight: weight, height: height, letterSpacing: size * track);

/// MaterialApp(theme: rjTheme(Brightness.light), darkTheme: rjTheme(Brightness.dark))
ThemeData rjTheme(Brightness brightness) {
  final c = brightness == Brightness.dark ? RjColors.dark : RjColors.light;
  final scheme = ColorScheme.fromSeed(seedColor: c.accent, brightness: brightness).copyWith(
    primary: c.accent, onPrimary: c.accentInk, primaryContainer: c.accentSoft, onPrimaryContainer: c.accent,
    secondaryContainer: c.accentSoft, onSecondaryContainer: c.accent, surface: c.bg, onSurface: c.text, onSurfaceVariant: c.muted,
    surfaceContainerLowest: c.surface, surfaceContainerLow: c.surface, surfaceContainer: c.surface, surfaceContainerHigh: c.surface, surfaceContainerHighest: c.surface2,
    outline: c.field, outlineVariant: c.line, error: c.bad, onError: c.badInk, errorContainer: c.badSoft, onErrorContainer: c.bad, inverseSurface: c.text, onInverseSurface: c.bg,
  );
  OutlineInputBorder edge(Color colour, [double width = 1]) => OutlineInputBorder(borderRadius: BorderRadius.circular(RjRadius.field), borderSide: BorderSide(color: colour, width: width));
  return ThemeData(
    colorScheme: scheme,
    scaffoldBackgroundColor: c.bg,
    fontFamily: 'Inter',
    textTheme: TextTheme(
      displaySmall: _text(RjSize.page, FontWeight.w700, 1.04, -.036), headlineLarge: _text(RjSize.section, FontWeight.w700, 1.08, -.036),
      headlineMedium: _text(RjSize.view, FontWeight.w700, 1.14, -.028), titleLarge: _text(RjSize.title, FontWeight.w700, 1.2, -.02),
      titleMedium: _text(RjSize.lead, FontWeight.w600, 1.4, -.02), titleSmall: _text(RjSize.small, FontWeight.w600, 1.4, 0),
      bodyLarge: _text(RjSize.body, FontWeight.w400, 1.5, -.011), bodyMedium: _text(RjSize.body, FontWeight.w400, 1.5, -.011), bodySmall: _text(RjSize.small, FontWeight.w400, 1.45, 0),
      labelLarge: _text(RjSize.body, FontWeight.w600, 1.2, -.011), labelMedium: _text(RjSize.small, FontWeight.w600, 1.3, 0), labelSmall: _text(RjSize.small, FontWeight.w600, 1.3, 0),
    ).apply(bodyColor: c.text, displayColor: c.text),
    inputDecorationTheme: InputDecorationTheme(
      filled: true, fillColor: c.surface, contentPadding: const EdgeInsets.symmetric(horizontal: RjSpace.s4, vertical: RjSpace.s3),
      enabledBorder: edge(c.field), focusedBorder: edge(c.accent, 2), errorBorder: edge(c.bad, 2), focusedErrorBorder: edge(c.bad, 2),
    ),
    bottomSheetTheme: BottomSheetThemeData(backgroundColor: c.surface, showDragHandle: true, shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(RjRadius.card)))),
  );
}

enum RjButtonKind { primary, plain, quiet, danger }

class RjButton extends StatelessWidget {
  const RjButton(this.text, {super.key, required this.onPressed, this.kind = RjButtonKind.plain});
  final String text;
  final VoidCallback? onPressed;
  final RjButtonKind kind;

  @override
  Widget build(BuildContext context) {
    final c = context.rj;
    final (fill, ink) = switch (kind) {
      RjButtonKind.primary => (c.accent, c.accentInk),
      RjButtonKind.plain => (c.surface2, c.text),
      RjButtonKind.quiet => (Colors.transparent, c.accent),
      RjButtonKind.danger => (c.bad, c.badInk),
    };
    return FilledButton(
      onPressed: onPressed,
      style: FilledButton.styleFrom(
        backgroundColor: fill, foregroundColor: ink, disabledBackgroundColor: fill.withValues(alpha: fill.a * .5), disabledForegroundColor: ink.withValues(alpha: .5),
        minimumSize: const Size(48, 48), padding: EdgeInsets.symmetric(horizontal: kind == RjButtonKind.quiet ? RjSpace.s3 : RjSpace.s6), shape: const StadiumBorder(),
      ),
      child: Text(text),
    );
  }
}

/// A surface for one subject. No border, no shadow.
class RjCard extends StatelessWidget {
  const RjCard({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) => Container(
        width: double.infinity,
        padding: const EdgeInsets.all(RjSpace.s5),
        decoration: BoxDecoration(color: context.rj.surface, borderRadius: BorderRadius.circular(RjRadius.card)),
        child: child,
      );
}

enum RjState { ok, warn, bad, neutral }

/// A state is a word and a shape, never colour alone.
class RjStatus extends StatelessWidget {
  const RjStatus(this.text, {super.key, this.state = RjState.neutral});
  final String text;
  final RjState state;

  @override
  Widget build(BuildContext context) {
    final c = context.rj;
    final (soft, ink, icon) = switch (state) {
      RjState.ok => (c.okSoft, c.ok, Icons.check),
      RjState.warn => (c.warnSoft, c.warn, Icons.priority_high),
      RjState.bad => (c.badSoft, c.bad, Icons.close),
      RjState.neutral => (c.surface2, c.muted, Icons.circle_outlined),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: RjSpace.s3, vertical: RjSpace.s1),
      decoration: ShapeDecoration(color: soft, shape: const StadiumBorder()),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(icon, size: 16, color: ink),
        const SizedBox(width: RjSpace.s2),
        Text(text, style: Theme.of(context).textTheme.labelMedium?.copyWith(color: ink)),
      ]),
    );
  }
}

/// Label above, hint below, and the problem beside the field until it is solved.
class RjField extends StatelessWidget {
  const RjField({super.key, required this.label, required this.controller, this.hint, this.error, this.keyboardType, this.onChanged});
  final String label;
  final TextEditingController controller;
  final String? hint, error;
  final TextInputType? keyboardType;
  final ValueChanged<String>? onChanged;

  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        ExcludeSemantics(child: Text(label, style: Theme.of(context).textTheme.titleSmall)),
        const SizedBox(height: RjSpace.s2),
        Semantics(
          label: label,
          child: TextField(controller: controller, keyboardType: keyboardType, onChanged: onChanged, decoration: InputDecoration(helperText: hint, errorText: error, errorMaxLines: 3)),
        ),
      ]);
}

/// Software proposes, a person decides: what, why, from where, and a way to say no.
class RjSuggestion extends StatelessWidget {
  const RjSuggestion({super.key, required this.title, required this.reason, required this.sources, required this.accept, required this.refuse, required this.onAccept, required this.onRefuse});
  final String title, reason, accept, refuse;
  final List<String> sources;
  final VoidCallback onAccept, onRefuse;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final quiet = context.rj.muted;
    return RjCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Suggested by the system', style: t.labelMedium?.copyWith(color: quiet)),
        const SizedBox(height: RjSpace.s4),
        Semantics(header: true, child: Text(title, style: t.titleMedium)),
        Text(reason, style: t.bodyLarge),
        const SizedBox(height: RjSpace.s4),
        Text('Based on ${sources.join(', ')}', style: t.bodySmall?.copyWith(color: quiet)),
        const SizedBox(height: RjSpace.s4),
        Wrap(spacing: RjSpace.s2, runSpacing: RjSpace.s2, children: [RjButton(accept, kind: RjButtonKind.primary, onPressed: onAccept), RjButton(refuse, onPressed: onRefuse)]),
      ]),
    );
  }
}
