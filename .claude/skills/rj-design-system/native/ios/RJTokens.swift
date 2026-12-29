// Made by scripts/build-tokens.mjs from assets/tokens.css. Change the values there, not here.
import SwiftUI
import UIKit

extension Color {
    /// A colour that follows light and dark. Values are 0xAARRGGBB.
    init(rjLight light: UInt32, dark: UInt32) {
        self.init(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(rj: dark) : UIColor(rj: light) })
    }
}

extension UIColor {
    convenience init(rj v: UInt32) {
        self.init(red: CGFloat((v >> 16) & 0xFF) / 255, green: CGFloat((v >> 8) & 0xFF) / 255, blue: CGFloat(v & 0xFF) / 255, alpha: CGFloat((v >> 24) & 0xFF) / 255)
    }
}

enum RJColor {
    static let bg = Color(rjLight: 0xFFF5F3F6, dark: 0xFF241B2B)
    static let surface = Color(rjLight: 0xFFFFFFFF, dark: 0xFF33283C)
    static let surface2 = Color(rjLight: 0xFFEAE6ED, dark: 0xFF43364E)
    static let tint = Color(rjLight: 0xFFFBE4EF, dark: 0xFF4B1C35)
    static let text = Color(rjLight: 0xFF1E1A22, dark: 0xFFF4F0F6)
    static let muted = Color(rjLight: 0xFF5E5866, dark: 0xFFC9C0D1)
    static let faint = Color(rjLight: 0xFF6A6373, dark: 0xFFB5ABBF)
    static let accent = Color(rjLight: 0xFFA8316F, dark: 0xFFFFA9D0)
    static let accentHover = Color(rjLight: 0xFF8A2459, dark: 0xFFFFC4DF)
    static let accentInk = Color(rjLight: 0xFFFFFFFF, dark: 0xFF2A1326)
    static let accentSoft = Color(rjLight: 0xFFFBE4EF, dark: 0xFF4B1C35)
    static let line = Color(rjLight: 0xFFDFDAE3, dark: 0xFF4A3B55)
    static let lineStrong = Color(rjLight: 0xFFBDB5C5, dark: 0xFF6D5C7A)
    static let field = Color(rjLight: 0xFF857C90, dark: 0xFF9A89A8)
    static let ok = Color(rjLight: 0xFF1B6B43, dark: 0xFF8ADBAE)
    static let okSoft = Color(rjLight: 0xFFDDF2E6, dark: 0xFF1D4434)
    static let warn = Color(rjLight: 0xFF8A5200, dark: 0xFFF2C078)
    static let warnSoft = Color(rjLight: 0xFFFCEBCF, dark: 0xFF4A3517)
    static let bad = Color(rjLight: 0xFFB3261E, dark: 0xFFFFB0A8)
    static let badSoft = Color(rjLight: 0xFFFBE3E0, dark: 0xFF552A2C)
    static let badInk = Color(rjLight: 0xFFFFFFFF, dark: 0xFF2A1326)
    static let c1 = Color(rjLight: 0xFFB83A78, dark: 0xFFD85C99)
    static let c2 = Color(rjLight: 0xFFB9770E, dark: 0xFFBF8220)
    static let c3 = Color(rjLight: 0xFF2F6FC4, dark: 0xFF4F8BE0)
    static let c4 = Color(rjLight: 0xFF1F8A5B, dark: 0xFF35A06C)
    static let g1 = Color(rjLight: 0xFFFFB067, dark: 0xFFFFB067)
    static let g2 = Color(rjLight: 0xFFEE6B62, dark: 0xFFEE6B62)
    static let g3 = Color(rjLight: 0xFFA8386F, dark: 0xFFA8386F)
    static let g4 = Color(rjLight: 0xFF6A2A63, dark: 0xFF6A2A63)
    static let g5 = Color(rjLight: 0xFFB0406F, dark: 0xFFB0406F)
    static let g6 = Color(rjLight: 0xFF7A2E66, dark: 0xFF7A2E66)
    static let g7 = Color(rjLight: 0xFF4A1F52, dark: 0xFF4A1F52)
    static let glass = Color(rjLight: 0xE6FFFFFF, dark: 0xEB33283C)
    static let backdrop = Color(rjLight: 0x802A1326, dark: 0x802A1326)
}

/// A hue names one thing (a project, a team) and follows it everywhere.
struct RJHue {
    let text: Color, soft: Color, from: Color, to: Color
    static let rose = RJHue(text: Color(rjLight: 0xFFA8316F, dark: 0xFFFFA9D0), soft: Color(rjLight: 0xFFFBE4EF, dark: 0xFF4B1C35), from: Color(rjLight: 0xFF6A2A63, dark: 0xFF6A2A63), to: Color(rjLight: 0xFFA8386F, dark: 0xFFA8386F))
    static let vermilion = RJHue(text: Color(rjLight: 0xFFA63A24, dark: 0xFFFFB59B), soft: Color(rjLight: 0xFFFBE7E0, dark: 0xFF4A2218), from: Color(rjLight: 0xFF9A3320, dark: 0xFF9A3320), to: Color(rjLight: 0xFFBA5524, dark: 0xFFBA5524))
    static let bronze = RJHue(text: Color(rjLight: 0xFF7A4E08, dark: 0xFFF1C57E), soft: Color(rjLight: 0xFFF7EAD2, dark: 0xFF46340F), from: Color(rjLight: 0xFF9A6408, dark: 0xFF9A6408), to: Color(rjLight: 0xFF6E4606, dark: 0xFF6E4606))
    static let green = RJHue(text: Color(rjLight: 0xFF23693A, dark: 0xFF97DDA9), soft: Color(rjLight: 0xFFE1F1E5, dark: 0xFF1D4229), from: Color(rjLight: 0xFF2B7A42, dark: 0xFF2B7A42), to: Color(rjLight: 0xFF19502E, dark: 0xFF19502E))
    static let blue = RJHue(text: Color(rjLight: 0xFF2F4F8A, dark: 0xFFA9C4F5), soft: Color(rjLight: 0xFFE4EAF6, dark: 0xFF233556), from: Color(rjLight: 0xFF2B4A80, dark: 0xFF2B4A80), to: Color(rjLight: 0xFF4C6DA3, dark: 0xFF4C6DA3))
    static let indigo = RJHue(text: Color(rjLight: 0xFF4F40B5, dark: 0xFFC3BAFF), soft: Color(rjLight: 0xFFEAE7FB, dark: 0xFF322A66), from: Color(rjLight: 0xFF5C4CC2, dark: 0xFF5C4CC2), to: Color(rjLight: 0xFF372A86, dark: 0xFF372A86))
}

enum RJSpace {
    static let s1: CGFloat = 4
    static let s2: CGFloat = 8
    static let s3: CGFloat = 12
    static let s4: CGFloat = 16
    static let s5: CGFloat = 20
    static let s6: CGFloat = 24
    static let s8: CGFloat = 32
    static let s10: CGFloat = 40
    static let s12: CGFloat = 48
    static let s14: CGFloat = 56
    static let s20: CGFloat = 80
}

enum RJRadius {
    static let small: CGFloat = 10
    static let field: CGFloat = 14
    static let group: CGFloat = 20
    static let card: CGFloat = 28
    static let hero: CGFloat = 40
}

/// Sizes at the standard setting. Each follows a system text style, so Dynamic Type works.
enum RJType: CaseIterable {
    case small, body, lead, title, view, section, page
    var size: CGFloat { switch self { case .small: 15; case .body: 17; case .lead: 18; case .title: 22; case .view: 26; case .section: 32; case .page: 38 } }
    var style: Font.TextStyle { switch self { case .small: .subheadline; case .body: .body; case .lead: .title3; case .title: .title2; case .view: .title; case .section: .largeTitle; case .page: .largeTitle } }
    var weight: Font.Weight { switch self { case .small: .regular; case .body: .regular; case .lead: .semibold; case .title: .bold; case .view: .bold; case .section: .bold; case .page: .bold } }
    var tracking: CGFloat { switch self { case .small: 0; case .body: -0.19; case .lead: -0.36; case .title: -0.44; case .view: -0.73; case .section: -1.15; case .page: -1.37 } }
}
