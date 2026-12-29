// RJ design system for React Native. Needs tokens.ts beside it, and Inter loaded under the name "Inter".
// Use the platform's own navigation (native tabs and stack), sheets, date pickers and switches; give them these colours.
import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, useColorScheme, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { dark, light, radius, space, type, type RJColors } from './tokens';

const Theme = createContext<RJColors>(light);
/** Wrap the app in this once. It follows the phone's light or dark setting unless you pass a scheme. */
export function RJProvider({ scheme, children }: { scheme?: 'light' | 'dark'; children: ReactNode }) {
  const system = useColorScheme();
  return <Theme.Provider value={(scheme ?? system) === 'dark' ? dark : light}>{children}</Theme.Provider>;
}
export const useRJ = () => useContext(Theme);

/** Colours for React Navigation: pass as `theme` to NavigationContainer, with its own `fonts`. */
export const navigationColors = (c: RJColors) => ({ primary: c.accent, background: c.bg, card: c.surface, text: c.text, border: c.line, notification: c.bad });

export function RJText({ kind = 'body', color, bold, style, ...rest }: TextProps & { kind?: keyof typeof type; color?: string; bold?: boolean }) {
  const c = useRJ();
  return <Text {...rest} style={[{ fontFamily: 'Inter', color: color ?? c.text }, type[kind], bold && s.bold, style]} />;
}

type Kind = 'primary' | 'plain' | 'quiet' | 'danger';
export function RJButton({ title, onPress, kind = 'plain', busy = false, disabled = false, wide = false }: { title: string; onPress: () => void; kind?: Kind; busy?: boolean; disabled?: boolean; wide?: boolean }) {
  const c = useRJ(), off = busy || disabled;
  const fill = { primary: c.accent, plain: c.surface2, quiet: 'transparent', danger: c.bad }[kind];
  const ink = { primary: c.accentInk, plain: c.text, quiet: c.accent, danger: c.badInk }[kind];
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: off, busy }} disabled={off} onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: fill, opacity: off ? 0.5 : pressed ? 0.8 : 1 }, kind === 'quiet' && s.quiet, wide && s.wide]}>
      {busy && <ActivityIndicator color={ink} />}
      <RJText bold color={ink}>{title}</RJText>
    </Pressable>
  );
}

/** A surface for one subject. No border, no shadow. */
export function RJCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, { backgroundColor: useRJ().surface }, style]}>{children}</View>;
}

/** A state is a word and a shape, never colour alone. */
export function RJStatus({ text, state = 'neutral' }: { text: string; state?: 'ok' | 'warn' | 'bad' | 'neutral' }) {
  const c = useRJ();
  const [soft, ink, mark] = { ok: [c.okSoft, c.ok, '✓'], warn: [c.warnSoft, c.warn, '!'], bad: [c.badSoft, c.bad, '✕'], neutral: [c.surface2, c.muted, '○'] }[state] as [string, string, string];
  return (
    <View accessible accessibilityLabel={text} style={[s.status, { backgroundColor: soft }]}>
      <RJText kind="small" bold color={ink}>{mark}</RJText><RJText kind="small" bold color={ink}>{text}</RJText>
    </View>
  );
}

/** Label above, hint below, and the problem beside the field until it is solved. */
export function RJField({ label, hint, error, ...input }: Omit<TextInputProps, 'style'> & { label: string; hint?: string; error?: string }) {
  const c = useRJ(), id = useId(), [focus, setFocus] = useState(false);
  return (
    <View style={s.field}>
      <RJText kind="small" bold nativeID={id}>{label}</RJText>
      <TextInput {...input} accessibilityLabel={label} accessibilityLabelledBy={id} accessibilityHint={error ?? hint} placeholderTextColor={c.faint} selectionColor={c.accent}
        onFocus={(e) => { setFocus(true); input.onFocus?.(e); }} onBlur={(e) => { setFocus(false); input.onBlur?.(e); }}
        style={[s.input, { color: c.text, backgroundColor: c.surface, borderColor: error ? c.bad : focus ? c.accent : c.field, borderWidth: error || focus ? 2 : 1 }]} />
      {error ? <RJText kind="small" bold color={c.bad} accessibilityLiveRegion="polite">{error}</RJText> : hint ? <RJText kind="small" color={c.muted}>{hint}</RJText> : null}
    </View>
  );
}

/** One of two to five views of the same subject. */
export function RJSegments<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  const c = useRJ();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={[s.segments, { backgroundColor: c.surface2 }]}>
      {options.map((o) => (
        <Pressable key={o} accessibilityRole="tab" accessibilityState={{ selected: o === value }} onPress={() => onChange(o)} style={[s.segment, o === value && { backgroundColor: c.surface }]}>
          <RJText bold color={o === value ? c.text : c.muted}>{o}</RJText>
        </Pressable>
      ))}
    </View>
  );
}

/** Software proposes, a person decides: what, why, from where, and a way to say no. */
export function RJSuggestion(p: { title: string; reason: string; sources: string[]; accept: string; refuse: string; onAccept: () => void; onRefuse: () => void }) {
  const c = useRJ();
  return (
    <RJCard style={s.suggest}>
      <RJText kind="small" bold color={c.muted}>Suggested by the system</RJText>
      <View><RJText kind="lead" accessibilityRole="header">{p.title}</RJText><RJText>{p.reason}</RJText></View>
      <RJText kind="small" color={c.muted}>{`Based on ${p.sources.join(', ')}`}</RJText>
      <View style={s.row}><RJButton kind="primary" title={p.accept} onPress={p.onAccept} /><RJButton title={p.refuse} onPress={p.onRefuse} /></View>
    </RJCard>
  );
}

const s = StyleSheet.create({
  bold: { fontWeight: '600' },
  button: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', gap: space.s2, paddingHorizontal: space.s6, paddingVertical: space.s2, borderRadius: radius.pill },
  quiet: { paddingHorizontal: space.s3 },
  wide: { alignSelf: 'stretch' },
  card: { padding: space.s5, borderRadius: radius.card, borderCurve: 'continuous' },
  status: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: space.s2, paddingHorizontal: space.s3, paddingVertical: space.s1, borderRadius: radius.pill },
  field: { gap: space.s2 },
  input: { minHeight: 48, paddingHorizontal: space.s4, borderRadius: radius.field, fontFamily: 'Inter', fontSize: type.body.fontSize },
  segments: { flexDirection: 'row', gap: space.s1, padding: space.s1, borderRadius: radius.pill },
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  suggest: { gap: space.s4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s2 },
});
