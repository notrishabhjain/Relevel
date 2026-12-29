// RJ design system for SwiftUI (iOS 17 and later). Needs RJTokens.swift, and Inter in the app bundle (UIAppFonts).
// System parts stay system parts: TabView, NavigationStack, sheet, Toggle, DatePicker, searchable. They bring Liquid Glass,
// Back by swipe, large text and VoiceOver with them. This file adds only what makes them ours.
import SwiftUI

extension View {
    func rjText(_ t: RJType, _ colour: Color = RJColor.text) -> some View {
        font(.custom("Inter", size: t.size, relativeTo: t.style).weight(t.weight)).tracking(t.tracking).foregroundStyle(colour)
    }
    /// A surface for one subject. No border, no shadow.
    func rjCard(padding: CGFloat = RJSpace.s5) -> some View {
        self.padding(padding).frame(maxWidth: .infinity, alignment: .leading)
            .background(RJColor.surface, in: .rect(cornerRadius: RJRadius.card, style: .continuous))
    }
    /// Once, on the root view: page colour and accent.
    func rjApp() -> some View { tint(RJColor.accent).background(RJColor.bg) }
}

struct RJButtonStyle: ButtonStyle {
    enum Kind { case primary, plain, quiet, danger }
    var kind: Kind = .plain
    var wide = false
    @Environment(\.isEnabled) private var on
    @Environment(\.accessibilityReduceMotion) private var calm

    func makeBody(configuration c: Configuration) -> some View {
        c.label.rjText(.body, ink).fontWeight(.semibold)
            .padding(.horizontal, kind == .quiet ? RJSpace.s3 : RJSpace.s6)
            .frame(maxWidth: wide ? .infinity : nil, minHeight: 48)
            .background(fill, in: .capsule).contentShape(.capsule)
            .opacity(on ? (c.isPressed ? 0.8 : 1) : 0.5)
            .scaleEffect(c.isPressed && !calm ? 0.98 : 1)
    }
    private var ink: Color {
        switch kind { case .primary: RJColor.accentInk; case .plain: RJColor.text; case .quiet: RJColor.accent; case .danger: RJColor.badInk }
    }
    private var fill: Color {
        switch kind { case .primary: RJColor.accent; case .plain: RJColor.surface2; case .quiet: .clear; case .danger: RJColor.bad }
    }
}

extension ButtonStyle where Self == RJButtonStyle {
    static func rj(_ kind: RJButtonStyle.Kind = .plain, wide: Bool = false) -> RJButtonStyle { RJButtonStyle(kind: kind, wide: wide) }
}

/// A state is a word and a shape, never colour alone.
struct RJStatus: View {
    enum Kind { case ok, warn, bad, neutral }
    let text: String
    let kind: Kind
    init(_ text: String, _ kind: Kind = .neutral) { self.text = text; self.kind = kind }

    var body: some View {
        Label(text, systemImage: symbol).rjText(.small, ink).fontWeight(.semibold)
            .padding(.horizontal, RJSpace.s3).padding(.vertical, RJSpace.s1).background(soft, in: .capsule)
    }
    private var symbol: String { switch kind { case .ok: "checkmark"; case .warn: "exclamationmark"; case .bad: "xmark"; case .neutral: "circle" } }
    private var ink: Color { switch kind { case .ok: RJColor.ok; case .warn: RJColor.warn; case .bad: RJColor.bad; case .neutral: RJColor.muted } }
    private var soft: Color { switch kind { case .ok: RJColor.okSoft; case .warn: RJColor.warnSoft; case .bad: RJColor.badSoft; case .neutral: RJColor.surface2 } }
}

/// Label above, hint below, and the problem beside the field until it is solved.
struct RJField: View {
    let label: String
    @Binding var text: String
    var hint: String?
    var error: String?
    @FocusState private var focused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: RJSpace.s2) {
            Text(label).rjText(.small).fontWeight(.semibold).accessibilityHidden(true)
            TextField("", text: $text).focused($focused).rjText(.body)
                .padding(.horizontal, RJSpace.s4).frame(minHeight: 48)
                .background(RJColor.surface, in: .rect(cornerRadius: RJRadius.field, style: .continuous))
                .overlay { RoundedRectangle(cornerRadius: RJRadius.field, style: .continuous).strokeBorder(edge, lineWidth: focused || error != nil ? 2 : 1) }
                .accessibilityLabel(label).accessibilityHint(error ?? hint ?? "")
            if let error {
                Label(error, systemImage: "exclamationmark.circle.fill").rjText(.small, RJColor.bad).fontWeight(.semibold)
            } else if let hint {
                Text(hint).rjText(.small, RJColor.muted).accessibilityHidden(true)
            }
        }
    }
    private var edge: Color { error != nil ? RJColor.bad : focused ? RJColor.accent : RJColor.field }
}

/// Software proposes, a person decides: what, why, from where, and a way to say no.
struct RJSuggestion: View {
    let title: String, reason: String, sources: [String], accept: String, refuse: String
    let onAccept: () -> Void, onRefuse: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: RJSpace.s4) {
            Label("Suggested by the system", systemImage: "diamond.fill").rjText(.small, RJColor.muted).fontWeight(.semibold)
            VStack(alignment: .leading, spacing: RJSpace.s1) {
                Text(title).rjText(.lead).accessibilityAddTraits(.isHeader)
                Text(reason).rjText(.body)
            }
            Text("Based on " + sources.joined(separator: ", ")).rjText(.small, RJColor.muted)
            ViewThatFits { HStack(spacing: RJSpace.s2) { buttons }; VStack(alignment: .leading, spacing: RJSpace.s2) { buttons } }
        }.rjCard()
    }
    @ViewBuilder private var buttons: some View {
        Button(accept, action: onAccept).buttonStyle(.rj(.primary))
        Button(refuse, action: onRefuse).buttonStyle(.rj())
    }
}

/// How the parts sit together. Copy it as a start.
struct RJExampleApp: View {
    @State private var card = ""
    @State private var problem: String?
    @State private var lending = false
    @State private var lent = 0

    var body: some View {
        TabView {
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: RJSpace.s5) {
                        HStack { Text("Hammer drill").rjText(.lead); Spacer(); RJStatus("On time", .ok) }.rjCard()
                        RJSuggestion(title: "Move loan 1131 to “late”", reason: "It was due on Friday and has not been scanned back in.", sources: ["card 1131", "counter log"], accept: "Mark as late", refuse: "Not late", onAccept: {}, onRefuse: {})
                        Button("New loan") { lending = true }.buttonStyle(.rj(.primary, wide: true))
                    }.padding(RJSpace.s4)
                }.background(RJColor.bg).navigationTitle("Loans")
            }.tabItem { Label("Loans", systemImage: "list.bullet") }
            NavigationStack { Text("Search").rjText(.body).navigationTitle("Search") }.tabItem { Label("Search", systemImage: "magnifyingglass") }
        }
        .sheet(isPresented: $lending) {
            VStack(alignment: .leading, spacing: RJSpace.s5) {
                Text("New loan").rjText(.title).accessibilityAddTraits(.isHeader)
                RJField(label: "Card number", text: $card, hint: "Four digits, under the barcode.", error: problem).keyboardType(.numberPad).onChange(of: card) { problem = nil }
                Button("Lend it") {
                    guard card.count == 4, card.allSatisfy(\.isNumber) else { problem = "Enter the four digits on the card."; return }
                    lent += 1; lending = false
                }.buttonStyle(.rj(.primary, wide: true))
            }
            .padding(RJSpace.s6).presentationDetents([.medium, .large]).presentationDragIndicator(.visible).presentationBackground(RJColor.surface)
        }
        .sensoryFeedback(.success, trigger: lent)
        .rjApp()
    }
}

#Preview { RJExampleApp() }
